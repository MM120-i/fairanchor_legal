import {
  appendFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";

import { createServer } from "node:http";
import { once } from "node:events";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { launch } from "chrome-launcher";
import lighthouse, { desktopConfig } from "lighthouse";
import { performanceSummary } from "./performance-budget.mjs";

const directory = process.argv[2] ?? "out";
const reports = ".cache/lighthouse";
mkdirSync(reports, { recursive: true });

// Serve a fixed snapshot on loopback. A plain file server without compression
// would charge Lighthouse for the uncompressed HTML and JavaScript.
const types = {
  html: "text/html; charset=utf-8",
  css: "text/css",
  js: "text/javascript",
  txt: "text/plain",
  svg: "image/svg+xml",
  jpg: "image/jpeg",
  webp: "image/webp",
  woff2: "font/woff2",
};

const assets = new Map();

for (const file of readdirSync(directory, { recursive: true })) {
  const type = types[file.split(".").pop()];

  if (!type) {
    continue;
  }

  const path = ("/" + file.replaceAll("\\", "/")).replace(
    /\/index\.html$/,
    "/",
  );

  const bytes = readFileSync(join(directory, file));
  const compress = type.startsWith("text/") || type === "image/svg+xml";
  const headers = { "Content-Type": type };

  if (compress) {
    headers["Content-Encoding"] = "gzip";
  }

  assets.set(path, { headers, body: compress ? gzipSync(bytes) : bytes });
}

const csp = readFileSync(join(directory, "_headers"), "utf8").match(
  /Content-Security-Policy: (.+)/,
)?.[1];

if (!csp) {
  throw new Error("Missing Netlify content security policy.");
}

const server = createServer((request, response) => {
  const file = assets.get(request.url.split("?")[0]);

  if (!file) {
    return response.writeHead(404).end();
  }

  response.setHeader("Content-Security-Policy", csp);
  response.writeHead(200, file.headers).end(file.body);
});

async function measure(url, device, port, name) {
  const { lhr, report } = await lighthouse(
    url,
    {
      port,
      output: "html",
      logLevel: "error",
      onlyCategories: ["performance"],
    },
    device === "desktop" ? desktopConfig : undefined,
  );

  writeFileSync(join(reports, name + ".html"), report);

  if (lhr.runtimeError) {
    throw new Error(lhr.runtimeError.message);
  }

  if (
    lhr.finalDisplayedUrl !== url ||
    lhr.audits["http-status-code"]?.score === 0
  ) {
    throw new Error(`Unexpected page for ${url}`);
  }

  const audits = lhr.audits;

  for (const request of audits["network-requests"].details.items)
    if (request.url.startsWith(origin + "/") && request.statusCode >= 400)
      throw new Error(`HTTP ${request.statusCode}: ${request.url}`);

  return {
    score: Math.round((lhr.categories.performance.score ?? NaN) * 100),
    lcp: audits["largest-contentful-paint"].numericValue,
    cls: audits["cumulative-layout-shift"].numericValue,
    tbt: audits["total-blocking-time"].numericValue,
    bytes: audits["total-byte-weight"].numericValue,
  };
}

function log(line) {
  console.log(line);

  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, line + "\n");
}

server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = "http://127.0.0.1:" + server.address().port;
let chrome;

try {
  chrome = await launch({ chromeFlags: ["--headless", "--disable-gpu"] });
  log("### Lighthouse performance — medians of three runs");
  log("| Page | Score | LCP (ms) | CLS | TBT (ms) | Transfer (KiB) | Result |");
  log("|---|---:|---:|---:|---:|---:|---|");

  for (const path of ["/", "/about/", "/services/", "/contact/"]) {
    if (!assets.has(path)) {
      throw new Error(`Missing page: ${path}`);
    }

    for (const device of ["mobile", "desktop"]) {
      const name = (path.split("/")[1] || "home") + "-" + device;
      const runs = [];

      for (let i = 1; i <= 3; i++) {
        runs.push(
          await measure(origin + path, device, chrome.port, name + "-" + i),
        );
      }

      const { median, failures } = performanceSummary(runs);
      const { score, lcp, cls, tbt, bytes } = median;

      log(
        `| ${name} | ${score} | ${lcp.toFixed()} | ${cls.toFixed(3)} | ${tbt.toFixed()} | ${(bytes / 1024).toFixed()} | ${failures.join(", ") || "Pass"} |`,
      );

      if (failures.length) {
        process.exitCode = 1;
      }
    }
  }
} finally {
  server.close();
  chrome?.kill();
}

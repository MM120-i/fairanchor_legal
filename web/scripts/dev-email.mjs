import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { parseEnv } from "node:util";
import next from "next";
import { config, parseInquiry } from "../netlify/edge-functions/contact.ts";
import { sendInquiry } from "../netlify/lib/send-inquiry.mjs";

// Keep the root .env out of Next.js and read only the mail credential.
function readKey() {
  const env = parseEnv(
    readFileSync(new URL("../../.env", import.meta.url), "utf8"),
  );

  const key = (env.RESEND_API_KEY || env.RESEND_API)?.trim();

  if (!key?.startsWith("re_"))
    throw new Error("Set RESEND_API_KEY in the repository root .env");

  return key;
}

const key = readKey();
const hostname = "127.0.0.1";
const port = 3000;
const allowedHosts = new Set([`${hostname}:${port}`, `localhost:${port}`]);
process.env.SITE_RELEASE = "preview";
process.env.CONTACT_MODE = "test";
process.env.FAIRANCHOR_LOCAL_EMAIL = "1";

const app = next({ dev: true, hostname, port, turbopack: true });
await app.prepare();
const handle = app.getRequestHandler();
let attempts = [];

async function submit(req) {
  const origin = `http://${req.headers.host}`;

  if (req.headers.origin !== origin) {
    return 403;
  }

  const now = Date.now();
  attempts = attempts.filter((time) => now - time < 60000);

  if (attempts.length >= 5) {
    return 429;
  }

  attempts.push(now);

  const request = new Request(origin + config.path, {
    method: "POST",
    headers: req.headers,
    body: req,
    duplex: "half",
  });

  const data = await parseInquiry(request, "test");

  if (data instanceof Response) {
    return data.status;
  }

  await sendInquiry(Object.fromEntries(data), "test", key);
  return 200;
}

createServer(async (req, res) => {
  if (!allowedHosts.has(req.headers.host)) {
    res.writeHead(403).end();
    return;
  }

  if (req.method !== "POST" || req.url !== config.path) {
    return handle(req, res);
  }

  const status = await submit(req).catch(() => {
    console.error(
      "Could not confirm the test email. Check Resend before retrying.",
    );
    return 502;
  });

  res.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });

  res.end(JSON.stringify({ received: status === 200 }));
}).listen(port, hostname, () => {
  console.log(
    `Email test: http://${hostname}:${port}/contact/ (sends to info@fairanchor.ca)`,
  );
});

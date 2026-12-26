// Only the token goes to Siteverify. Do not log its response or pass on
// the visitor's form entries, request headers or IP address.
export async function verifyTurnstile(
  token: string,
  hostname: string,
  secret: string | undefined,
): Promise<boolean> {
  if (
    !secret?.trim() ||
    /^[123]x0{10}/.test(secret.trim()) ||
    !token.trim() ||
    token.length > 2048
  ) {
    return false;
  }

  try {
    const result = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({ secret: secret.trim(), response: token }),
        redirect: "error",
        signal: AbortSignal.timeout(5000),
      },
    );

    if (!result.ok) {
      return false;
    }

    const check = await result.json();

    return (
      check.success === true &&
      check.hostname === hostname &&
      check.action === "inquiry"
    );
  } catch {
    return false;
  }
}

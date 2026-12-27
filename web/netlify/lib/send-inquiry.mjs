export async function sendInquiry(data, mode, apiKey) {
  const id = data.submission_id;
  const { name, email, topic, message, service_title: service } = data;

  if (
    ![name, email, service, data.preferred].every(
      (value) => typeof value === "string" && value.trim(),
    ) ||
    !/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
      email,
    ) ||
    (mode === "test" && !/@example\.com$/i.test(email))
  ) {
    throw new Error("Invalid inquiry fields. Check Netlify Forms.");
  }

  const key = apiKey?.trim();

  if (!key)
    throw new Error("Missing Resend configuration. Check Netlify Forms.");

  let response;

  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `fairanchor-${mode}/${id}`,
      },
      body: JSON.stringify({
        from: "FairAnchor <alerts@notify.fairanchor.ca>",
        to: ["info@fairanchor.ca"],
        reply_to: email,
        ...(mode === "live"
          ? { tags: [{ name: "inquiry_id", value: id }] }
          : {}),
        subject:
          mode === "test"
            ? "FairAnchor delivery test"
            : "New FairAnchor website inquiry",
        text: [
          mode === "test"
            ? "TEST ONLY — fictional inquiry. Do not reply."
            : "Website inquiry — Reply goes to the address entered by the visitor. Verify it before sharing sensitive details.",
          "",
          `Name: ${name}`,
          `Email: ${email}`,
          "Preferred contact: " + data.preferred,
          "Phone: " + (data.phone || "—"),
          "Matter: " + service,
          "Notice: " + (topic || "—"),
          "Municipality or court: " + (data.court || "—"),
          "Next date: " + (data.next_date || "—"),
          "",
          "Question:",
          message || "—",
        ].join("\n"),
      }),
    });
  } catch {
    throw new Error("Alert status unknown. Check Resend and Netlify Forms.");
  }

  if (!response.ok) {
    throw new Error(
      `Resend rejected the alert (HTTP ${response.status}). Check Netlify Forms.`,
    );
  }
}

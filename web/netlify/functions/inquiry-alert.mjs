// Netlify fires formSubmitted only for verified submissions. The inbox is
// Netlify Forms. Email is a separate notification with no client details.
const alerts = {
  async formSubmitted({ data }) {
    const mode = process.env.CONTACT_MODE;

    if (mode !== "test" && mode !== "live") {
      return;
    }

    const id = data?.submission_id;

    if (
      typeof id !== "string" ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
        id,
      ) ||
      data.consent !== "yes"
    ) {
      return;
    }

    const key = process.env.RESEND_API_KEY;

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
          subject:
            mode === "test"
              ? "FairAnchor delivery test"
              : "New FairAnchor website inquiry",
          text:
            mode === "test"
              ? "A fictional test was verified. Check the Netlify Forms dashboard."
              : "A new inquiry is available. Sign in to Netlify Forms to review it.",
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
  },
};

export default alerts;

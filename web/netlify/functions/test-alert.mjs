// Netlify invokes this event handler for verified form submissions.
// No HTTP route, client-provided recipient or inquiry content in alerts.
const testAlert = {
  async formSubmitted({ data }) {
    if (process.env.RESEND_TEST_ALERTS !== "true") {
      return;
    }

    if (
      data?.consent !== "test-only" ||
      data.message !== "Fictional delivery test only." ||
      !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(data.test_id)
    ) {
      return;
    }

    const key = process.env.RESEND_API_KEY;

    if (!key) {
      throw new Error("Missing Resend configuration for test alerts.");
    }

    let response;

    try {
      response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(8000),
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `fairanchor-test/${data.test_id}`,
        },
        body: JSON.stringify({
          from: "FairAnchor <alerts@notify.fairanchor.ca>",
          to: ["info@fairanchor.ca"],
          subject: "FairAnchor delivery test",
          text: "Netlify Forms verified a test submission. Check the Forms dashboard to confirm the test.",
        }),
      });
    } catch {
      throw new Error(
        "Test alert status unknown. Check Resend before retrying.",
      );
    }
    if (!response.ok) {
      throw new Error(
        `Resend rejected the test alert (HTTP ${response.status}).`,
      );
    }
  },
};

export default testAlert;

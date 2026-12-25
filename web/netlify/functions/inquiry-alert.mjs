import { sendInquiry } from "../lib/send-inquiry.mjs";

// Only verified Netlify Forms submissions reach this handler. Keep personal
// details out of the subject, errors and logs. Never send a copy to the visitor.
const alerts = {
  async formSubmitted({ data }) {
    const mode = process.env.CONTACT_MODE;

    if ((mode !== "test" && mode !== "live") || data?.inquiry_mode !== mode) {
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

    await sendInquiry(data, mode, process.env.RESEND_API_KEY);
  },
};

export default alerts;

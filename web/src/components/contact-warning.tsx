import { T } from "./language";

export function ContactWarning() {
  return (
    <p className="channel-warning">
      <T>
        Do not send documents, ID, or confidential details in your first
        message. Messaging us does not create a paralegal-client relationship
        and does not extend any deadline. Call first to ask how to share
        documents securely.
      </T>
    </p>
  );
}

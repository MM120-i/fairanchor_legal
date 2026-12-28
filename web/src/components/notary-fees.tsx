import { T } from "./language";
import { siteConfig } from "@/lib/site-config";

export function NotaryFees() {
  const fees = siteConfig.fees.notary;

  const prices: [string, number | null][] = [
    ["Per document", fees.per_document_cad],
    ["Per signature", fees.per_signature_cad],
    ["Each extra copy", fees.extra_copy_cad],
    ["Travel", fees.travel_cad],
    ["After hours", fees.after_hours_cad],
  ];

  const rows = prices.filter(
    ([, price]) => typeof price === "number" && price >= 0,
  );

  return (
    <section>
      <h2>
        <T>Notary fees</T>
      </h2>
      {rows.length ? (
        <table className="w-full text-left">
          <thead>
            <tr>
              <th scope="col">
                <T>Service</T>
              </th>
              <th scope="col">
                <T>Fee (CAD)</T>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, price]) => (
              <tr className="border-b border-line" key={label}>
                <th scope="row" className="py-2 font-normal">
                  <T>{label}</T>
                </th>
                <td>{`$${price}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>
          <T>
            Call with your document type and number of copies to confirm the fee
            before your appointment.
          </T>
        </p>
      )}
      {fees.hst_treatment.trim() && (
        <p>
          <T>{fees.hst_treatment}</T>
        </p>
      )}
      {fees.payment_methods.trim() && (
        <p>
          <T>Payment methods</T> — <T>{fees.payment_methods}</T>
        </p>
      )}
    </section>
  );
}

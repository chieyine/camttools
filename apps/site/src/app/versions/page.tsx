import { reviewedDate } from "../../lib/content";

const rows = [
  ["camt.052", "V14 current", "V08 archived"],
  ["camt.053", "V14 current", "V08 archived"],
  ["camt.054", "V14 current", "V08 archived"]
] as const;

export const metadata = { title: "Initial version policy", description: "Initial exact CAMT namespace targets.", alternates:{canonical:"/versions"} };

export default function VersionsPage() {
  return (
    <section className="page-shell">
      <p className="eyebrow">Reviewed {reviewedDate}</p>
      <h1>Initial CAMT version policy</h1>
      <p>Support is granted per exact namespace and operation. Unknown versions never use the nearest adapter.</p>
      <div className="table-wrap"><table><caption>Exact registered launch-family targets</caption><thead><tr><th scope="col">Family</th><th scope="col">Current target</th><th scope="col">Archived target</th></tr></thead>
        <tbody>{rows.map(([family, current, archived]) => <tr key={family}><th>{family}</th><td>{current}</td><td>{archived}</td></tr>)}</tbody>
      </table></div>
      <section><h2>Operation-specific support</h2><p>Identification, preserving parsing, viewing, semantic checks, reconciliation, comparison, formatting, and generic CSV/XLSX/JSON exports target the registered namespaces. Conservative MT940 export is limited to complete camt.053 statements. Exact XSD execution and generated CAMT remain unavailable until reviewed official schema packages are acquired.</p></section>
    </section>
  );
}

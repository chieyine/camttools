import Link from "next/link";
import { publicTools } from "../../lib/content";

export const metadata = { title: "CAMT Tools Directory", description: "Working local tools for viewing, validating, reconciling, exporting, repairing, and protecting supported CAMT files.", alternates:{canonical:"/tools"} };

export default function ToolsPage() {
  return (
    <section className="page-shell">
      <p className="eyebrow">Capability registry</p>
      <h1>CAMT tools</h1>
      <p className="lede">Only working capabilities receive an indexable page. Exact-XSD validation and generated-CAMT migration remain excluded while their release gates are closed; comparison, formatting, conservative camt.053-to-MT940, anonymisation, literal redaction, and lexical-safe repair are available locally with explicit limitations.</p>
      <div className="card-grid">
        {publicTools.map((tool) => (
          <article className="card" key={tool.slug}>
            <p className="status">{tool.category}</p>
            <h2><Link href={`/${tool.slug}`}>{tool.shortTitle}</Link></h2>
            <p>{tool.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

import Link from "next/link";
import type { PublicToolPage as Tool } from "../lib/content";
import { reviewedDate } from "../lib/content";
import { Breadcrumbs } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import { WorkspaceCallout } from "./WorkspaceCallout";

export function ToolPage({ tool }: { readonly tool: Tool }) {
  const url = `https://camttools.com/${tool.slug}`;
  return <>
    <JsonLd data={{ "@context": "https://schema.org", "@type": "SoftwareApplication", name: tool.shortTitle, applicationCategory: "FinanceApplication", operatingSystem: tool.delivery === "cli" ? "Local command line" : "Modern web browser", url, description: tool.description, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }} />
    <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Tools", item: "https://camttools.com/tools" }, { "@type": "ListItem", position: 2, name: tool.shortTitle, item: url }] }} />
    <article className="page-shell content-page">
      <Breadcrumbs items={[{ label: "Tools", href: "/tools" }, { label: tool.shortTitle }]} />
      <p className="eyebrow">{tool.category} · reviewed {reviewedDate}</p><h1>{tool.title}</h1><p className="lede">{tool.description}</p>
      {tool.delivery === "cli" ? <section className="limits"><h2>Local command-line tool</h2><p>This capability is implemented in the repository CLI and processes files locally. It is not presented as a browser workspace action in this release.</p></section> : <WorkspaceCallout label={`Open ${tool.shortTitle}`} />}
      <div className="fact-grid"><section><h2>Inputs</h2><ul>{tool.inputs.map(item=><li key={item}>{item}</li>)}</ul></section><section><h2>Outputs</h2><ul>{tool.outputs.map(item=><li key={item}>{item}</li>)}</ul></section></div>
      <section><h2>How it works</h2><ol className="steps">{tool.steps.map(item=><li key={item}>{item}</li>)}</ol></section>
      <section><h2>Versions and hierarchy</h2><ul>{tool.versions.map(item=><li key={item}>{item}</li>)}</ul><p>{tool.rowLevel}</p></section>
      <section><h2>Amounts, signs, and preservation</h2><p>{tool.amountBehaviour}</p><p>The original file remains unchanged and recoverable. Every download profile states its assumptions and transformation or loss behavior.</p></section>
      <section className="limits"><h2>Limits and claims we do not make</h2><ul>{tool.limitations.map(item=><li key={item}>{item}</li>)}</ul></section>
      <section><h2>Synthetic example</h2><p>Use the public synthetic samples to examine structure without exposing a real account or transaction.</p><p><Link href="/samples">Browse synthetic CAMT samples</Link> · <Link href="/versions">Check exact namespace support</Link> · <Link href="/changelog">Read the changelog</Link></p></section>
    </article>
  </>;
}

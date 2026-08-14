import Link from "next/link";
import { JsonLd } from "../components/JsonLd";
import { WorkspaceCallout } from "../components/WorkspaceCallout";
import { publicTools } from "../lib/content";

const workspaceUrl = process.env.NEXT_PUBLIC_WORKSPACE_URL ?? "https://app.camttools.com";

export default function HomePage() {
  return (
    <>
      <JsonLd data={{"@context":"https://schema.org","@type":"WebSite",name:"CAMT Tools",url:"https://camttools.com",description:"Private, version-aware tools for CAMT account-reporting files."}} />
      <section className="hero">
        <p className="eyebrow">Local-first ISO 20022 account reporting</p>
        <h1>Understand CAMT files without uploading them</h1>
        <p className="lede">
          Open, analyse, validate, reconcile, export, anonymise, redact, and repair supported camt.052,
          camt.053, and camt.054 messages in a separate private browser workspace.
        </p>
        <div className="actions">
          <a className="button primary" href={workspaceUrl}>Open the private workspace</a>
          <Link className="button secondary" href="/viewer">See how the viewer works</Link>
        </div>
        <p className="trust">Local processing · Version-aware validation · No account required</p>
      </section>
      <section className="panel" aria-labelledby="foundation-title"><p className="eyebrow">Capability boundary</p><h2 id="foundation-title">Working tools, with unavailable layers shown honestly</h2><p>The workspace supports exact namespace identification, preserving models, semantic validation, reconciliation, comparison, safe formatting, read-only exports including conservative camt.053-to-MT940, anonymisation, literal redaction, and lexical-safe repair. Exact XSD execution, generated CAMT, semantic repair, and MT940-to-CAMT remain gated until their evidence packages are complete.</p>
        <dl className="stats">
          <div><dt>Launch families</dt><dd>3</dd></div>
          <div><dt>Target namespaces</dt><dd>6</dd></div>
          <div><dt>Public tool pages</dt><dd>{publicTools.length}</dd></div>
        </dl>
      </section>
      <section className="section-block"><p className="eyebrow">Explore</p><h2>Choose the task, not a generic converter</h2><div className="card-grid">{publicTools.slice(0,6).map(tool=><article className="card" key={tool.slug}><p className="status">{tool.category}</p><h3><Link href={`/${tool.slug}`}>{tool.shortTitle}</Link></h3><p>{tool.description}</p></article>)}</div></section>
      <section className="section-block split"><div><p className="eyebrow">Exactness</p><h2>Entry totals stay separate from transaction details</h2><p>Money retains decimal scale and currency. Signed values derive from explicit credit/debit indicators. Unknown nodes remain preserved or appear in a loss report.</p><Link href="/guides/understand-camt-entries-and-transaction-details">Read the hierarchy guide</Link></div><div><p className="eyebrow">Trust</p><h2>Your statement is not public-site content</h2><p>The public site explains the product. The separate workspace has no ads, analytics, accounts, remote fonts, or file-processing API.</p><Link href="/how-it-works">How local processing works</Link></div></section>
      <WorkspaceCallout />
    </>
  );
}

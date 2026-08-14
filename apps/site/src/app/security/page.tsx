export const metadata = { title: "Security", description: "CAMT Tools security boundary and reporting guidance.", alternates:{canonical:"/security"} };

export default function SecurityPage() {
  return (
    <section className="page-shell prose">
      <p className="eyebrow">Private by architecture</p>
      <h1>Security</h1>
      <p>The private workspace is a separate application with no advertising, session replay, third-party analytics, remote fonts, or file-processing API.</p>
      <h2>Defensive XML handling</h2><p>DOCTYPE, ENTITY, XInclude, external-resource constructs, malformed XML, and configured resource-limit violations fail before financial interpretation. Unknown namespaces never fall back to a nearby adapter.</p>
      <h2>Security claims</h2><p>CAMT Tools does not claim to verify XML signatures, certificates, bank authenticity, or importer compatibility. Original bytes remain recoverable, and transformed output is labelled synthetic or user-generated as applicable.</p>
      <h2>Report an issue</h2>
      <p>Contact <a href="mailto:security@camttools.com">security@camttools.com</a> with a synthetic reproduction. Never attach a real bank file or financial value. The machine-readable disclosure policy is available at <a href="/.well-known/security.txt">security.txt</a>.</p>
    </section>
  );
}

export function JsonLd({ data }: { readonly data: Record<string, unknown> }) {
  const payload = JSON.stringify(data).replaceAll("<", "\\u003c").replaceAll("\u2028", "\\u2028").replaceAll("\u2029", "\\u2029");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: payload }} />;
}

import Link from "next/link";
import { formatPages, guides, publicTools, trustPages } from "../../lib/content";

export const metadata = { title: "Search CAMT Tools", description: "Search the public CAMT Tools reference and capability pages.", alternates: { canonical: "/search" }, robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: { readonly searchParams: Promise<{ q?: string }> }) {
  const query = ((await searchParams).q ?? "").trim();
  const needle = query.toLocaleLowerCase();
  const results = query === "" ? [] : [
    ...publicTools.map((item) => ({ title: item.title, description: item.description, href: `/${item.slug}` })),
    ...guides.map((item) => ({ title: item.title, description: item.description, href: `/guides/${item.slug}` })),
    ...formatPages.map((item) => ({ title: item.title, description: item.description, href: `/formats/${item.slug}` })),
    ...trustPages.map((item) => ({ title: item.title, description: item.description, href: `/${item.slug}` }))
  ].filter((item) => `${item.title} ${item.description}`.toLocaleLowerCase().includes(needle));
  return <section className="page-shell"><p className="eyebrow">Noindex utility</p><h1>Search CAMT Tools</h1><form action="/search" method="get"><label htmlFor="site-search">Search the public reference</label><input id="site-search" name="q" type="search" defaultValue={query} /><button type="submit">Search</button></form>{query === "" ? <p className="hint">Search tools, guides, formats, and trust pages.</p> : results.length === 0 ? <p className="empty">No public pages matched “{query}”.</p> : <section><h2>{results.length} result{results.length === 1 ? "" : "s"}</h2><div className="card-grid">{results.map((item) => <article className="card" key={item.href}><h3><Link href={item.href}>{item.title}</Link></h3><p>{item.description}</p></article>)}</div></section>}</section>;
}

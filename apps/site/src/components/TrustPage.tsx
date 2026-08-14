import { Breadcrumbs } from "./Breadcrumbs";
import { reviewedDate } from "../lib/content";
export function TrustPage({ page }: { readonly page: { readonly title: string; readonly description: string; readonly sections: readonly { readonly heading: string; readonly body: string }[] } }) {
  return <article className="page-shell content-page"><Breadcrumbs items={[{label:"Home",href:"/"},{label:page.title}]} /><p className="eyebrow">Trust and policy · reviewed {reviewedDate}</p><h1>{page.title}</h1><p className="lede">{page.description}</p>{page.sections.map(section=><section key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></section>)}</article>;
}

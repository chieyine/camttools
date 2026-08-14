import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "../../../components/Breadcrumbs";
import { JsonLd } from "../../../components/JsonLd";
import { WorkspaceCallout } from "../../../components/WorkspaceCallout";
import { findGuide, findPublicTool, guides, reviewedIsoDate, reviewedDate } from "../../../lib/content";
export function generateStaticParams(){return guides.map(({slug})=>({slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const guide=findGuide(slug);return guide?{title:guide.title,description:guide.description,alternates:{canonical:`/guides/${slug}`},openGraph:{title:guide.title,description:guide.description,url:`/guides/${slug}`,type:"article"},twitter:{card:"summary_large_image",title:guide.title,description:guide.description}}:{};}
export default async function GuideRoute({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const guide=findGuide(slug);if(!guide)notFound();const tool=findPublicTool(guide.toolSlug)!;const url=`https://camttools.com/guides/${slug}`;return <><JsonLd data={{"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:reviewedIsoDate,dateModified:reviewedIsoDate,mainEntityOfPage:url,author:{"@type":"Organization",name:"CAMT Tools"}}}/><article className="page-shell content-page"><Breadcrumbs items={[{label:"Guides",href:"/guides"},{label:guide.title}]}/><p className="eyebrow">Guide · reviewed {reviewedDate}</p><h1>{guide.title}</h1><p className="lede">{guide.description}</p>{guide.sections.map(section=><section key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></section>)}<WorkspaceCallout label={`Try ${tool.shortTitle}`}/><p>Related tool: <Link href={`/${tool.slug}`}>{tool.title}</Link></p></article></>}

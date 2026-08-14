import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolPage } from "../../components/ToolPage";
import { TrustPage } from "../../components/TrustPage";
import { findPublicTool, findTrustPage, publicTools, trustPages } from "../../lib/content";
export function generateStaticParams(){return [...publicTools,...trustPages].map(({slug})=>({tool:slug}));}
export async function generateMetadata({params}:{params:Promise<{tool:string}>}):Promise<Metadata>{const {tool:slug}=await params;const page=findPublicTool(slug)??findTrustPage(slug);if(!page)return{};return{title:page.title,description:page.description,alternates:{canonical:`/${slug}`},openGraph:{title:page.title,description:page.description,url:`/${slug}`,type:"website"},twitter:{card:"summary_large_image",title:page.title,description:page.description}};}
export default async function PublicRootRoute({params}:{params:Promise<{tool:string}>}){const {tool:slug}=await params;const tool=findPublicTool(slug);if(tool)return <ToolPage tool={tool}/>;const trust=findTrustPage(slug);if(trust)return <TrustPage page={trust}/>;notFound();}

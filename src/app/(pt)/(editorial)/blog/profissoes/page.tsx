import type { Metadata } from "next";
import { BlogEditorialHubPage, buildBlogEditorialHubMetadata } from "../HubRouteViews";

export const revalidate = 3600;
export const metadata: Metadata = buildBlogEditorialHubMetadata("profissoes");
export default async function Page() { return <BlogEditorialHubPage id="profissoes" />; }

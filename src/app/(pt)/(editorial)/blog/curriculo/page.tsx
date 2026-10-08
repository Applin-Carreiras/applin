import type { Metadata } from "next";
import { BlogEditorialHubPage, buildBlogEditorialHubMetadata } from "../HubRouteViews";

export const revalidate = 3600;
export const metadata: Metadata = buildBlogEditorialHubMetadata("curriculo");
export default async function Page() { return <BlogEditorialHubPage id="curriculo" />; }

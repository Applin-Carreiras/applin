import type { Metadata } from "next";
import { BlogEditorialHubPage, buildBlogEditorialHubMetadata } from "../HubRouteViews";

export const revalidate = 3600;
export const metadata: Metadata = buildBlogEditorialHubMetadata("emprego");
export default async function Page() { return <BlogEditorialHubPage id="emprego" />; }

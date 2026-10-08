import type { Metadata } from "next";
import { BlogEditorialHubPage, buildBlogEditorialHubMetadata } from "../HubRouteViews";

export const revalidate = 3600;
export const metadata: Metadata = buildBlogEditorialHubMetadata("carreira");
export default async function Page() { return <BlogEditorialHubPage id="carreira" />; }

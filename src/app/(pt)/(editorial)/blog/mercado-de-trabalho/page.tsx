import type { Metadata } from "next";
import { BlogEditorialHubPage, buildBlogEditorialHubMetadata } from "../HubRouteViews";

export const revalidate = 3600;
export const metadata: Metadata = buildBlogEditorialHubMetadata("mercado-de-trabalho");
export default async function Page() { return <BlogEditorialHubPage id="mercado-de-trabalho" />; }

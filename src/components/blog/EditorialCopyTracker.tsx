"use client";

import { useEffect, useRef } from "react";
import { trackEditorialCopy } from "@/lib/analytics/posthog";
import { getGeneratorResource, type CopyResource } from "@/lib/editorial/copy-resources";

export default function EditorialCopyTracker({ slug }: { slug: string }) {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const body = marker.current?.parentElement;
    const article = body?.closest("article") ?? body;
    if (!body || !article) return;

    const targets = new Map<Element, CopyResource>();
    for (const resource of ["resume", "whatsapp", "example"] as const) {
      const target = body.querySelector(`[data-copy-resource="${resource}"]`);
      if (target) targets.set(target, resource);
    }

    const observer = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const resource = targets.get(entry.target);
        if (!entry.isIntersecting || !resource) continue;
        targets.delete(entry.target);
        observer?.unobserve(entry.target);
        trackEditorialCopy("editorial_copy_section_view", slug, resource);
      }
    });
    for (const target of targets.keys()) observer?.observe(target);

    function onGeneratorClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const href = event.target.closest("a[href]")?.getAttribute("href");
      const resource = href && getGeneratorResource(href);
      if (resource) {
        trackEditorialCopy("editorial_generator_click", slug, resource);
      }
    }

    article.addEventListener("click", onGeneratorClick, true);
    return () => {
      observer?.disconnect();
      article.removeEventListener("click", onGeneratorClick, true);
    };
  }, [slug]);

  return <span hidden ref={marker} />;
}

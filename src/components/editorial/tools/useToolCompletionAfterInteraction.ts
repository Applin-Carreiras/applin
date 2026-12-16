import { useCallback, useEffect, useRef, useState } from "react";
import { trackToolCompleted } from "@/lib/analytics/posthog";

export function useToolCompletionAfterInteraction(
  toolSlug: string,
  actionType: string,
  hasValidResult: boolean,
): () => void {
  const [hasInteracted, setHasInteracted] = useState(false);
  const tracked = useRef(false);

  useEffect(() => {
    if (!hasInteracted || !hasValidResult || tracked.current) return;

    tracked.current = true;
    trackToolCompleted(toolSlug, actionType);
  }, [actionType, hasInteracted, hasValidResult, toolSlug]);

  return useCallback(() => setHasInteracted(true), []);
}

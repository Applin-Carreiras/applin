import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { trackToolCompleted } from "@/lib/analytics/posthog";
import { useToolCompletionAfterInteraction } from "./useToolCompletionAfterInteraction";

vi.mock("@/lib/analytics/posthog", () => ({ trackToolCompleted: vi.fn() }));

function Tool({ hasValidResult }: { hasValidResult: boolean }) {
  const markInteraction = useToolCompletionAfterInteraction("simulador-escala-6x1", "simulate", hasValidResult);
  return <button onClick={markInteraction}>Alterar dado</button>;
}

it("counts the first valid result after an interaction even when a default result was shown", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const container = document.createElement("div");
  const root = createRoot(container);

  try {
    await act(async () => root.render(<Tool hasValidResult />));
    expect(trackToolCompleted).not.toHaveBeenCalled();

    await act(async () => root.render(<Tool hasValidResult={false} />));
    await act(async () => container.querySelector("button")?.click());
    expect(trackToolCompleted).not.toHaveBeenCalled();

    await act(async () => root.render(<Tool hasValidResult />));
    await act(async () => container.querySelector("button")?.click());
    expect(trackToolCompleted).toHaveBeenCalledExactlyOnceWith("simulador-escala-6x1", "simulate");
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});

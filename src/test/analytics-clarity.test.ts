import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("Microsoft Clarity integration", () => {
  it("includes lazy-loaded Clarity script with hostname safety guard in AppRootLayout", () => {
    const layout = fs.readFileSync(
      path.resolve(__dirname, "../app/AppRootLayout.tsx"),
      "utf8",
    );
    expect(layout).toContain('id="microsoft-clarity"');
    expect(layout).toContain('strategy="lazyOnload"');
    expect(layout).toContain("https://www.clarity.ms/tag/");
    expect(layout).toContain("zbmzcblxka");
    expect(layout).toContain("window.location.hostname==='localhost'");
    expect(layout).toContain("<ClarityTracker />");
  });
});

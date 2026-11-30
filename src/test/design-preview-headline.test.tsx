import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DesignPreview } from "@/components/DesignPreview";
import { normalizeTokens } from "@/lib/design";

afterEach(cleanup);

describe("DesignPreview headline", () => {
  it.each(["poster", "split", "stacked", "editorial"] as const)(
    "breaks a long word instead of clipping it in the %s hero",
    (heroLayout) => {
      const tokens = normalizeTokens({ heroLayout });
      render(
        <DesignPreview
          t={tokens}
          c={{
            brand: "Clay House",
            headline: "An independent ceramics studio",
            sub: "Wheel classes in Portland.",
            cta: "Book a class",
            features: [],
            quote: "",
          }}
        />,
      );
      const headline = screen.getByRole("heading", { level: 1 });
      expect(headline.style.overflowWrap).toBe("anywhere");
    },
  );
});

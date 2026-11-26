import { usesNewGalleryTypeface } from "./authored-font-availability";
import type { State } from "./studio-state";
import {
  authoredQuoteChangesLegacyOutput,
  getAuthoredFaqs,
  getAuthoredFeatures,
  getAuthoredMetrics,
  getAuthoredPlans,
  hasAuthoredFeatureDescription,
} from "./authored-content";

type LaunchState = Pick<State, "content" | "page" | "purpose" | "nav" | "integration" | "tokens">;

/** Runtime review identity only; never added to saved page settings or work hashes. */
export function buildStudioLaunchArtifact(state: LaunchState) {
  const isAuthoredPage =
    state.integration === "new" && state.purpose.experience !== "app" && state.content !== null;
  const features = state.content ? getAuthoredFeatures(state.content.features) : [];
  const hasExtendedSections =
    isAuthoredPage &&
    state.content !== null &&
    (getAuthoredMetrics(state.content.metrics).length > 0 ||
      getAuthoredPlans(state.content.plans).length > 0 ||
      getAuthoredFaqs(state.content.faqs).length > 0);
  const authoredOutputRevision = !isAuthoredPage
    ? undefined
    : features.length === 0 && !hasExtendedSections
      ? ("content-flow-v1" as const)
      : state.page.composition === "product" &&
          features.some((feature) => !hasAuthoredFeatureDescription(feature))
        ? ("product-details-v1" as const)
        : undefined;
  return {
    content: state.content,
    page: state.page,
    experience: state.purpose.experience,
    nav: state.nav,
    // Preserve prior revisions and exact legacy identities for unaffected renderer branches.
    ...(authoredOutputRevision ? { authoredOutputRevision } : {}),
    ...(hasExtendedSections ? { authoredSectionsRevision: "ooux-sections-v1" as const } : {}),
    ...(isAuthoredPage &&
    state.tokens &&
    usesNewGalleryTypeface(state.tokens.headingFont, state.tokens.bodyFont)
      ? { authoredFontRevision: "gallery-type-v1" as const }
      : {}),
    ...(isAuthoredPage && authoredQuoteChangesLegacyOutput(state.content?.quote)
      ? { authoredQuoteRevision: "quote-text-v1" as const }
      : {}),
  };
}

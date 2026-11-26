import type { Content, ContentFaq, ContentMetric, ContentPlan } from "./design";

const cleanField = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/** Preserve owner punctuation; only surrounding whitespace is presentation padding. */
export function getAuthoredQuote(value: unknown): string {
  return cleanField(value);
}

/** Compare with v14 output for review invalidation only. Never render the legacy text. */
export function authoredQuoteChangesLegacyOutput(value: unknown): boolean {
  const quote = getAuthoredQuote(value);
  if (!quote) return false;
  const legacy = "“" + quote.replace(/^["“]+|["”]+$/g, "") + "”";
  return quote !== legacy;
}

/** A disclosure needs additional content, not merely a visible heading. */
export function hasAuthoredFeatureDescription(feature: Content["features"][number]): boolean {
  return typeof feature?.body === "string" && !!feature.body.trim();
}

/** The renderer and evidence identity use the same definition of a visible feature. */
export function getAuthoredFeatures(features: Content["features"]): Content["features"] {
  return (Array.isArray(features) ? features : []).filter(
    (feature) => feature && (cleanField(feature.title) || cleanField(feature.body)),
  );
}

/** Proof figures render only when both the figure and its plain-language label exist. */
export function getAuthoredMetrics(metrics: Content["metrics"]): ContentMetric[] {
  return (Array.isArray(metrics) ? metrics : [])
    .filter((item) => item && cleanField(item.value) && cleanField(item.label))
    .slice(0, 6)
    .map((item) => ({ value: cleanField(item.value), label: cleanField(item.label) }));
}

/** Options/pricing cards render only when a real option name and price or detail exist. */
export function getAuthoredPlans(plans: Content["plans"]): ContentPlan[] {
  return (Array.isArray(plans) ? plans : [])
    .filter(
      (plan) =>
        plan && cleanField(plan.name) && (cleanField(plan.price) || cleanField(plan.detail)),
    )
    .slice(0, 6)
    .map((plan) => ({
      name: cleanField(plan.name),
      price: cleanField(plan.price),
      detail: cleanField(plan.detail),
    }));
}

/** FAQ disclosures render only when both question and answer have real owner words. */
export function getAuthoredFaqs(faqs: Content["faqs"]): ContentFaq[] {
  return (Array.isArray(faqs) ? faqs : [])
    .filter((faq) => faq && cleanField(faq.question) && cleanField(faq.answer))
    .slice(0, 8)
    .map((faq) => ({
      question: cleanField(faq.question),
      answer: cleanField(faq.answer),
    }));
}

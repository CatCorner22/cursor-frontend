// Color-vision-deficiency (CVD) simulation and Display-P3 wide-gamut tokens,
// implemented from first principles with no extra packages.
//
// CVD simulation follows Machado, Oliveira & Fernandes (2009), "A Physiologically-
// based Model for Simulation of Color Vision Deficiency", IEEE TVCG 15(6):1291–1298.
// Their severity-1.0 matrices operate on LINEAR sRGB, so every simulation decodes
// the sRGB transfer curve first, multiplies, clamps, then re-encodes.
//
// Display-P3 conversion follows CSS Color Module Level 4: linear sRGB → CIE XYZ (D65)
// → linear Display-P3 → sRGB-shaped transfer curve (Display-P3 reuses the sRGB curve).
import { contrast } from "./design";

export type CvdType = "protanopia" | "deuteranopia" | "tritanopia" | "achromatopsia";

type Vec3 = [number, number, number];
type Mat3 = readonly [Vec3, Vec3, Vec3];

export const CVD_TYPES: readonly CvdType[] = [
  "protanopia",
  "deuteranopia",
  "tritanopia",
  "achromatopsia",
];

/** Plain-English labels used by the Studio lens (never color-only). */
export const CVD_LABELS: Record<CvdType, string> = {
  protanopia: "Red-weak (protanopia)",
  deuteranopia: "Green-weak (deuteranopia)",
  tritanopia: "Blue-weak (tritanopia)",
  achromatopsia: "No color (achromatopsia)",
};

/** Machado et al. (2009) severity 1.0 matrices, applied to linear sRGB. */
const MACHADO_2009: Record<Exclude<CvdType, "achromatopsia">, Mat3> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

function parseHex(hex: string): Vec3 {
  const clean = String(hex).trim().replace(/^#/, "");
  const full =
    clean.length === 3 || clean.length === 4
      ? clean
          .slice(0, 3)
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const channels = [0, 2, 4].map((i) => {
    const n = parseInt(full.slice(i, i + 2), 16);
    return Number.isFinite(n) ? n / 255 : 0;
  });
  return channels as Vec3;
}

function toHex([r, g, b]: Vec3): string {
  return (
    "#" +
    [r, g, b]
      .map((v) =>
        Math.round(clamp01(v) * 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

/** sRGB (and Display-P3) electro-optical transfer: encoded 0..1 → linear light. */
function decode(c: number): number {
  const sign = c < 0 ? -1 : 1;
  const a = Math.abs(c);
  return a <= 0.04045 ? c / 12.92 : sign * ((a + 0.055) / 1.055) ** 2.4;
}

/** Inverse transfer: linear light → encoded 0..1. */
function encode(c: number): number {
  const sign = c < 0 ? -1 : 1;
  const a = Math.abs(c);
  return a <= 0.0031308 ? c * 12.92 : sign * (1.055 * a ** (1 / 2.4) - 0.055);
}

function mul(m: Mat3, [x, y, z]: Vec3): Vec3 {
  return [
    m[0][0] * x + m[0][1] * y + m[0][2] * z,
    m[1][0] * x + m[1][1] * y + m[1][2] * z,
    m[2][0] * x + m[2][1] * y + m[2][2] * z,
  ];
}

function linearSrgb(hex: string): Vec3 {
  return parseHex(hex).map(decode) as Vec3;
}

/**
 * Simulates how a color appears with a color-vision deficiency.
 *
 * Uses the Machado, Oliveira & Fernandes (2009) severity-1.0 matrices in linear
 * sRGB. For `severity` below 1 the matrix is linearly interpolated with the
 * identity (0 = typical vision). Achromatopsia maps to the Rec.709 relative
 * luminance grey (Y = 0.2126 R + 0.7152 G + 0.0722 B, linear).
 */
export function simulateCvd(hex: string, type: CvdType, severity = 1): string {
  const s = clamp01(Number.isFinite(severity) ? severity : 1);
  const lin = linearSrgb(hex);
  let out: Vec3;
  if (type === "achromatopsia") {
    const y = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
    out = lin.map((c) => (1 - s) * c + s * y) as Vec3;
  } else {
    const m = MACHADO_2009[type];
    const blended = m.map((row, i) =>
      row.map((value, j) => (1 - s) * (i === j ? 1 : 0) + s * value),
    ) as unknown as Mat3;
    out = mul(blended, lin);
  }
  return toHex(out.map((c) => encode(clamp01(c))) as Vec3);
}

/** sRGB hex → OKLab [L, a, b] (Björn Ottosson, 2020). */
export function hexToOklab(hex: string): Vec3 {
  const [r, g, b] = linearSrgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Euclidean distance in OKLab (ΔE_ok). ~0.02 is near a just-noticeable difference. */
export function deltaEOk(a: string, b: string): number {
  const [l1, a1, b1] = hexToOklab(a);
  const [l2, a2, b2] = hexToOklab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}

export type CvdPalette = {
  ink: string;
  background: string;
  accent: string;
  surface?: string;
  muted?: string;
};

export type CvdPairCheck = {
  pair: string;
  ratio: number;
  min: number;
  pass: boolean;
};

export type CvdSimulation = {
  type: CvdType;
  label: string;
  palette: Required<Pick<CvdPalette, "ink" | "background" | "accent">> &
    Pick<CvdPalette, "surface" | "muted">;
  checks: CvdPairCheck[];
  accentInkDeltaE: number;
  pass: boolean;
  issues: string[];
};

export type CvdReport = {
  pass: boolean;
  simulations: CvdSimulation[];
  issues: string[];
  suggestions: string[];
  thresholds: { minTextContrast: number; minUiContrast: number; minAccentInkDeltaE: number };
  prevalence: string[];
};

/** WCAG 2.2 SC 1.4.3 body-text minimum (ink/background and muted/surface). */
export const CVD_MIN_TEXT_CONTRAST = 4.5;
/** WCAG 2.2 SC 1.4.11 non-text minimum: the accent fills buttons and marks, not body copy. */
export const CVD_MIN_UI_CONTRAST = 3;
/**
 * Minimum OKLab distance between accent and ink after simulation. ΔE_ok ≈ 0.02 is
 * roughly one just-noticeable difference; 0.08 (about four JNDs) is chosen so links
 * or highlights remain clearly separable from body text at a glance, not merely
 * detectable side by side. This is a design heuristic, not a WCAG requirement.
 */
export const CVD_MIN_ACCENT_DELTA_E = 0.08;

/**
 * Prevalence notes. Roughly 8% of men and 0.5% of women of Northern-European
 * ancestry have some form of red-green CVD; tritan defects and complete
 * achromatopsia are rare (well under 0.01%). Simulation model: Machado,
 * Oliveira & Fernandes (2009), IEEE TVCG 15(6).
 */
export const CVD_PREVALENCE: readonly string[] = [
  "About 8% of men and 0.5% of women have some red-green color-vision difference (protan or deutan).",
  "Blue-yellow (tritan) differences and seeing no color at all are rare, but the same fixes help everyone.",
  "Simulations follow Machado, Oliveira & Fernandes (2009); they approximate, not replace, testing with real people.",
];

const ACCENT_FIX = "Add an underline or icon so the accent doesn't rely on color alone.";

const round2 = (v: number) => Math.round(v * 100) / 100;

/** Checks text contrast and accent-vs-ink separation under each simulated CVD type. */
export function auditCvdPalette(palette: CvdPalette): CvdReport {
  const simulations: CvdSimulation[] = CVD_TYPES.map((type) => {
    const sim = (hex: string) => simulateCvd(hex, type);
    const simulated: CvdSimulation["palette"] = {
      ink: sim(palette.ink),
      background: sim(palette.background),
      accent: sim(palette.accent),
      ...(palette.surface ? { surface: sim(palette.surface) } : {}),
      ...(palette.muted ? { muted: sim(palette.muted) } : {}),
    };
    const checks: CvdPairCheck[] = [];
    const push = (pair: string, fg: string, bg: string, min: number) => {
      const ratio = contrast(fg, bg);
      checks.push({ pair, ratio: round2(ratio), min, pass: ratio >= min });
    };
    push("Text on background", simulated.ink, simulated.background, CVD_MIN_TEXT_CONTRAST);
    if (simulated.muted)
      push(
        "Secondary text on surface",
        simulated.muted,
        simulated.surface ?? simulated.background,
        CVD_MIN_TEXT_CONTRAST,
      );
    push("Accent on background", simulated.accent, simulated.background, CVD_MIN_UI_CONTRAST);

    const accentInkDeltaE = Math.round(deltaEOk(simulated.accent, simulated.ink) * 1000) / 1000;
    const label = CVD_LABELS[type];
    const issues = checks
      .filter((check) => !check.pass)
      .map(
        (check) =>
          `${label}: ${check.pair.toLowerCase()} drops to ${check.ratio.toFixed(2)}:1 (needs ${check.min}:1).`,
      );
    if (accentInkDeltaE < CVD_MIN_ACCENT_DELTA_E)
      issues.push(`${label}: the accent becomes hard to tell apart from the main text color.`);
    return {
      type,
      label,
      palette: simulated,
      checks,
      accentInkDeltaE,
      pass: issues.length === 0,
      issues,
    };
  });

  const issues = simulations.flatMap((s) => s.issues);
  const suggestions: string[] = [];
  if (simulations.some((s) => s.accentInkDeltaE < CVD_MIN_ACCENT_DELTA_E))
    suggestions.push(ACCENT_FIX);
  if (simulations.some((s) => s.checks.some((c) => !c.pass && c.pair !== "Accent on background")))
    suggestions.push(
      "Darken the text (or lighten the background) until every text pair stays at 4.5:1 or more.",
    );
  if (simulations.some((s) => s.checks.some((c) => !c.pass && c.pair === "Accent on background")))
    suggestions.push(
      "Shift the accent's lightness away from the background, or pair accent text with an underline.",
    );

  return {
    pass: issues.length === 0,
    simulations,
    issues,
    suggestions,
    thresholds: {
      minTextContrast: CVD_MIN_TEXT_CONTRAST,
      minUiContrast: CVD_MIN_UI_CONTRAST,
      minAccentInkDeltaE: CVD_MIN_ACCENT_DELTA_E,
    },
    prevalence: [...CVD_PREVALENCE],
  };
}

// ---------------------------------------------------------------------------
// Display-P3 wide gamut (CSS Color 4 matrices, D65 white).

const LINEAR_SRGB_TO_XYZ: Mat3 = [
  [0.41239079926595934, 0.357584339383878, 0.1804807884018343],
  [0.21263900587151027, 0.715168678767756, 0.07219231536073371],
  [0.01933081871559182, 0.11919477979462598, 0.9505321522496607],
];
const XYZ_TO_LINEAR_P3: Mat3 = [
  [2.493496911941425, -0.9313836179191239, -0.40271078445071684],
  [-0.8294889695615747, 1.7626640603183463, 0.023624685841943577],
  [0.03584583024378447, -0.07617238926804182, 0.9568845240076872],
];
/** Y row of linear Display-P3 → XYZ, used for luminance of out-of-sRGB colors. */
const LINEAR_P3_LUMINANCE: Vec3 = [0.2289745640697488, 0.6917385218365064, 0.079286914093745];

function formatChannel(v: number): string {
  const n = Number(clamp01(v).toFixed(4));
  return String(Object.is(n, -0) ? 0 : n);
}

function p3String(encoded: Vec3): string {
  return `color(display-p3 ${encoded.map(formatChannel).join(" ")})`;
}

function linearSrgbToLinearP3(lin: Vec3): Vec3 {
  return mul(XYZ_TO_LINEAR_P3, mul(LINEAR_SRGB_TO_XYZ, lin));
}

/** sRGB hex → `color(display-p3 r g b)` with 4-decimal channels (same visible color). */
export function toDisplayP3(hex: string): string {
  return p3String(linearSrgbToLinearP3(linearSrgb(hex)).map(encode) as Vec3);
}

function oklchToLinearSrgb(L: number, C: number, H: number): Vec3 {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inP3 = (linP3: Vec3) => linP3.every((v) => v >= -1e-6 && v <= 1 + 1e-6);

/**
 * Raises OKLCH chroma of an sRGB color by `factor` at constant lightness and hue,
 * binary-searching the largest chroma that still fits inside Display-P3. Returns a
 * `color(display-p3 …)` string. Intended for the accent only.
 */
export function boostP3Chroma(hex: string, factor = 1.15): string {
  const [L, a, b] = hexToOklab(hex);
  const C = Math.hypot(a, b);
  const H = (Math.atan2(b, a) * 180) / Math.PI;
  if (C < 0.02 || !(factor > 1)) return toDisplayP3(hex);
  const toP3 = (chroma: number) => linearSrgbToLinearP3(oklchToLinearSrgb(L, chroma, H));
  let target = C * factor;
  if (!inP3(toP3(target))) {
    let lo = C,
      hi = target;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inP3(toP3(mid))) lo = mid;
      else hi = mid;
    }
    target = lo;
  }
  return p3String(toP3(target).map((v) => encode(clamp01(v))) as Vec3);
}

/** WCAG relative luminance of a `color(display-p3 r g b)` string. */
export function displayP3Luminance(p3: string): number | null {
  const match = /^color\(display-p3\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\)$/.exec(p3.trim());
  if (!match) return null;
  const lin = [match[1], match[2], match[3]].map((v) => decode(Number(v))) as Vec3;
  return (
    lin[0] * LINEAR_P3_LUMINANCE[0] +
    lin[1] * LINEAR_P3_LUMINANCE[1] +
    lin[2] * LINEAR_P3_LUMINANCE[2]
  );
}

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const P3_RE = /^color\(display-p3 [\d.]+ [\d.]+ [\d.]+\)$/;
const PROP_RE = /^(?:--)?[a-z][a-z0-9-]*$/i;

/**
 * Emits a progressive-enhancement CSS block that re-declares color tokens in
 * Display-P3 for screens that support it. sRGB declarations stay the default;
 * non-color values and unsafe property names are skipped.
 */
export function emitWideGamutTokens(tokens: Record<string, string>, selector = ":root"): string {
  const lines = Object.entries(tokens)
    .filter(([name]) => PROP_RE.test(name))
    .map(([name, value]) => {
      const raw = String(value).trim();
      const p3 = HEX_RE.test(raw) ? toDisplayP3(raw) : P3_RE.test(raw) ? raw : null;
      return p3 ? `    ${name.startsWith("--") ? name : `--${name}`}: ${p3};` : null;
    })
    .filter((line): line is string => line !== null);
  return `@supports (color: color(display-p3 1 1 1)) {\n  ${selector} {\n${lines.join("\n")}\n  }\n}\n`;
}

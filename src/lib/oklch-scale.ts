// Perceptual color science & tonal craft: 12-step OKLCH role scales, APCA Lc
// contrast, and hue-tinted layered elevation derived deterministically from Tokens.
import { contrast, normalizeTokens, type Tokens } from "./design";
import { hexToOklch, oklchToHex } from "./skins";

export type StepScale12 = readonly [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];

export type CompiledPalette = {
  polarity: "light" | "dark";
  neutral: StepScale12;
  accent: StepScale12;
  borderSubtle: string;
  borderControl: string;
  borderStrong: string;
  surfaceHover: string;
  accentHover: string;
  elevationSubtle: string;
  elevationCard: string;
  elevationFloat: string;
  apca: {
    inkOnBg: number;
    inkOnSurface: number;
    mutedOnBg: number;
    mutedOnSurface: number;
    onAccent: number;
  };
};

function srgbChannels(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  return [
    parseInt(full.slice(0, 2), 16) / 255,
    parseInt(full.slice(2, 4), 16) / 255,
    parseInt(full.slice(4, 6), 16) / 255,
  ];
}

function apcaLuminance(hex: string): number {
  const [r, g, b] = srgbChannels(hex);
  const y = 0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;
  // APCA 0.0.98G-4g soft black clamp for ambient screen flare.
  return y > 0.022 ? y : y + (0.022 - y) ** 1.414;
}

/**
 * Signed APCA perceptual lightness contrast (Lc, approx. -108 to +106).
 * Positive values indicate dark text on a lighter ground; negative values
 * indicate light text on a darker ground. |Lc| >= 75 suits body reading,
 * |Lc| >= 60 suits secondary copy/UI controls, and |Lc| >= 45 suits display type.
 */
export function apcaContrast(textHex: string, bgHex: string): number {
  const yTxt = apcaLuminance(textHex);
  const yBg = apcaLuminance(bgHex);
  if (Math.abs(yBg - yTxt) < 0.0005) return 0;
  if (yBg > yTxt) {
    const sapc = (yBg ** 0.56 - yTxt ** 0.57) * 1.14;
    return sapc < 0.1 ? 0 : Math.round((sapc - 0.027) * 1000) / 10;
  }
  const sapc = (yBg ** 0.65 - yTxt ** 0.62) * 1.14;
  return sapc > -0.1 ? 0 : Math.round((sapc + 0.027) * 1000) / 10;
}

export function absApca(textHex: string, bgHex: string): number {
  return Math.abs(apcaContrast(textHex, bgHex));
}

const LIGHT_STEPS: readonly number[] = [
  0.99, 0.975, 0.952, 0.928, 0.9, 0.865, 0.815, 0.735, 0.56, 0.5, 0.42, 0.19,
];
const DARK_STEPS: readonly number[] = [
  0.145, 0.172, 0.205, 0.238, 0.272, 0.315, 0.375, 0.465, 0.58, 0.635, 0.76, 0.945,
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function ensureContrast(
  candidate: string,
  ground: string,
  minRatio: number,
  preferLight: boolean,
): string {
  if (contrast(candidate, ground) >= minRatio) return candidate;
  const [l0, c0, h0] = hexToOklch(candidate);
  let lo = l0;
  let hi = preferLight ? 0.995 : 0.05;
  let best = preferLight ? "#ffffff" : "#000000";
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    const hex = oklchToHex([mid, c0 * 0.9, h0]);
    if (contrast(hex, ground) >= minRatio) {
      best = hex;
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return contrast(best, ground) >= minRatio ? best : preferLight ? "#ffffff" : "#000000";
}

function rgbTriplet(hex: string): string {
  const [r, g, b] = srgbChannels(hex).map((v) => Math.round(v * 255));
  return `${r}, ${g}, ${b}`;
}

/**
 * Deterministically compiles Focus's 6 seed colors into a 12-step perceptual
 * OKLCH neutral & accent role system (Radix-style functional steps 1..12),
 * paired with hue-tinted multi-layer shadows and APCA perceptual metrics.
 */
export function compileColorScale(input: Tokens): CompiledPalette {
  const t = normalizeTokens(input);
  const polarity: "light" | "dark" =
    contrast(t.ink, "#000000") > contrast(t.ink, "#ffffff") ? "dark" : "light";
  const isDark = polarity === "dark";
  const [bgL, bgC, bgH] = hexToOklch(t.bg);
  const [, inkC, inkH] = hexToOklch(t.ink);
  const [accL, accC, accH] = hexToOklch(t.accent);

  const neutralHue = bgC >= 0.004 ? bgH : inkC >= 0.004 ? inkH : accH;
  const neutralChroma = Math.min(Math.max(bgC, inkC * 0.5, 0.006), 0.026);
  const curve = isDark ? DARK_STEPS : LIGHT_STEPS;

  const neutralRaw = curve.map((stepL, idx) => {
    if (idx === 0) return t.bg;
    if (idx === 1) {
      const targetL = isDark ? Math.min(0.92, bgL + 0.028) : Math.max(0.08, bgL - 0.018);
      return oklchToHex([targetL, neutralChroma, neutralHue]);
    }
    if (idx === 10) return ensureContrast(t.muted, t.bg, 4.5, isDark);
    if (idx === 11) return ensureContrast(t.ink, t.bg, 7, isDark);
    // Anchor steps 3..9 relative to actual bg lightness so custom dark/light grounds stay monotonic.
    const anchor = isDark
      ? Math.min(0.9, Math.max(stepL, bgL + 0.032 * idx))
      : Math.max(0.12, Math.min(stepL, bgL - 0.028 * idx));
    const chromaTapering = idx >= 7 ? neutralChroma * 1.15 : neutralChroma;
    return oklchToHex([anchor, chromaTapering, neutralHue]);
  });

  const peakChroma = Math.max(accC, 0.09) * (isDark ? 0.92 : 1);
  const accentRaw = curve.map((stepL, idx) => {
    if (idx === 8) return t.accent;
    if (idx === 9) {
      // Perceptual solid hover: shift lightness cleanly while keeping on-accent contrast >= 4.5:1.
      const delta = isDark ? 0.045 : -0.045;
      const shifted = oklchToHex([Math.min(0.93, Math.max(0.14, accL + delta)), peakChroma, accH]);
      return contrast(t.accentInk, shifted) >= 4.5 ? shifted : t.accent;
    }
    const cScale =
      idx <= 2
        ? lerp(0.014, 0.042, idx / 2)
        : idx <= 7
          ? lerp(0.055, peakChroma * 0.72, (idx - 3) / 4)
          : idx === 10
            ? peakChroma * 0.85
            : peakChroma * 0.55;
    return oklchToHex([stepL, cScale, accH]);
  });

  const borderSubtle = neutralRaw[5]!;
  const borderControl = neutralRaw[6]!;
  const borderStrong = ensureContrast(neutralRaw[7]!, t.bg, 3, isDark);

  const [surfL, surfC, surfH] = hexToOklch(t.surface);
  const surfaceHover = oklchToHex([
    isDark ? Math.min(0.92, surfL + 0.032) : Math.max(0.08, surfL - 0.024),
    Math.min(Math.max(surfC, neutralChroma), 0.03),
    surfC >= 0.004 ? surfH : neutralHue,
  ]);
  const accentHover = accentRaw[9]!;

  const shadowRgb = rgbTriplet(oklchToHex([0.16, Math.min(neutralChroma * 2, 0.04), neutralHue]));
  const rimRgb = rgbTriplet(oklchToHex([0.96, 0.01, neutralHue]));
  const elevationSubtle = isDark
    ? `inset 0 1px 0 rgba(${rimRgb}, 0.07), 0 1px 2px rgba(0, 0, 0, 0.36)`
    : `0 1px 2px rgba(${shadowRgb}, 0.05), 0 2px 6px -1px rgba(${shadowRgb}, 0.06)`;
  const elevationCard = isDark
    ? `inset 0 1px 0 rgba(${rimRgb}, 0.09), 0 2px 4px rgba(0, 0, 0, 0.38), 0 10px 24px -6px rgba(0, 0, 0, 0.46)`
    : `0 1px 2px rgba(${shadowRgb}, 0.04), 0 4px 12px -2px rgba(${shadowRgb}, 0.07), 0 14px 28px -8px rgba(${shadowRgb}, 0.08)`;
  const elevationFloat = isDark
    ? `inset 0 1px 0 rgba(${rimRgb}, 0.12), 0 6px 16px -2px rgba(0, 0, 0, 0.48), 0 24px 48px -12px rgba(0, 0, 0, 0.58)`
    : `0 2px 4px rgba(${shadowRgb}, 0.05), 0 10px 22px -4px rgba(${shadowRgb}, 0.09), 0 28px 52px -12px rgba(${shadowRgb}, 0.12)`;

  return {
    polarity,
    neutral: neutralRaw as unknown as StepScale12,
    accent: accentRaw as unknown as StepScale12,
    borderSubtle,
    borderControl,
    borderStrong,
    surfaceHover,
    accentHover,
    elevationSubtle,
    elevationCard,
    elevationFloat,
    apca: {
      inkOnBg: apcaContrast(t.ink, t.bg),
      inkOnSurface: apcaContrast(t.ink, t.surface),
      mutedOnBg: apcaContrast(t.muted, t.bg),
      mutedOnSurface: apcaContrast(t.muted, t.surface),
      onAccent: apcaContrast(t.accentInk, t.accent),
    },
  };
}

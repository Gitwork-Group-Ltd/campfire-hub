/**
 * Derive a client's accent tokens from one brand hex.
 *
 * The hub fills with `--cf-orange` and, by default, writes dark (ink) text on
 * that fill. Campfire's amber is light, so ink reads fine. A dark accent, like
 * Wella's `#BB0C2F`, needs LIGHT text on its fills, so we also compute
 * `--cf-on-accent` (ink or white, whichever has more contrast on the accent).
 *
 * `--cf-orange-text` is the accent used AS text on light surfaces (links, big
 * figures, badge text); it is darkened if the raw accent is too light to stay
 * AA-legible on the paper background. `--cf-orange-300` is a lighter tint for
 * hovers. One stored hex drives all four, so a client picks a colour and the
 * whole hub retints coherently.
 *
 * Mirrors the contrast logic in the brand theme studio; keep them in step.
 */

const INK = "#1B0D02";
const WHITE = "#FFFFFF";
const PAPER = "#F6F3F0";

type Rgb = { r: number; g: number; b: number };

function parseHex(hex: string): Rgb | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function toHex({ r, g, b }: Rgb): string {
  const h = (c: number) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
}

function luminance({ r, g, b }: Rgb): number {
  const ch = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

/** WCAG contrast ratio between two hex colours (1–21). */
function contrast(a: string, b: string): number {
  const ra = parseHex(a);
  const rb = parseHex(b);
  if (!ra || !rb) return 1;
  const la = luminance(ra);
  const lb = luminance(rb);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** Ink or white, whichever reads better on this background. */
export function bestTextOn(bg: string): string {
  return contrast(bg, WHITE) >= contrast(bg, INK) ? WHITE : INK;
}

/** WCAG contrast ratio between two hex colours (1–21). Exposed for previews. */
export function contrastRatio(a: string, b: string): number {
  return contrast(a, b);
}

/** Blend `hex` toward `toward` by `amount` (0–1). */
function mix(hex: string, toward: string, amount: number): string {
  const a = parseHex(hex);
  const b = parseHex(toward);
  if (!a || !b) return hex;
  return toHex({
    r: a.r + (b.r - a.r) * amount,
    g: a.g + (b.g - a.g) * amount,
    b: a.b + (b.b - a.b) * amount,
  });
}

/** Darken toward ink until the colour meets `need` contrast on `bg`. */
function darkenUntilAA(hex: string, bg: string, need = 4.5): string {
  let out = hex;
  for (let i = 0; i < 10 && contrast(out, bg) < need; i++) {
    out = mix(out, INK, 0.1);
  }
  return out;
}

export type AccentTokens = {
  "--cf-orange": string;
  "--cf-orange-300": string;
  "--cf-orange-text": string;
  "--cf-on-accent": string;
};

/**
 * Turn one brand hex into the accent token set. Returns null for a malformed
 * hex, so callers can fall back to the Campfire palette.
 */
export function accentTheme(hexRaw: string): AccentTokens | null {
  const rgb = parseHex(hexRaw);
  if (!rgb) return null;
  let accent = toHex(rgb);
  // Accessibility floor for a weak brand colour: text on the accent fill must
  // stay legible for ANY hex. If the better of white/ink text can't reach
  // AA-large (3:1) on the raw accent — a muddy mid-tone that would look gross —
  // darken toward ink until it does. The hue is kept; only the lightness moves.
  for (let i = 0; i < 12 && contrast(accent, bestTextOn(accent)) < 3; i++) {
    accent = mix(accent, INK, 0.08);
  }
  // Accent-as-text must stay legible on the lighter of the two light surfaces.
  const text = contrast(accent, PAPER) >= 4.5 ? accent : darkenUntilAA(accent, PAPER, 4.5);
  return {
    "--cf-orange": accent,
    "--cf-orange-300": mix(accent, WHITE, 0.16),
    "--cf-orange-text": text,
    "--cf-on-accent": bestTextOn(accent),
  };
}

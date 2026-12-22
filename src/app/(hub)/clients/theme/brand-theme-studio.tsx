"use client";

import { Check, Minus, X } from "lucide-react";
import { useId, useMemo, useState } from "react";

/**
 * Brand theme studio: pick a client's accent, preview the retinted hub live,
 * and read the WCAG contrast of every pairing before you commit.
 *
 * The hub is "almost white-label": a client keeps the same product, retinted
 * through the accent tokens only (see ClientTheme). This tool is where that
 * accent is chosen. The live hub renders dark text on the accent by default, so
 * a dark accent (like Wella's red) needs light text on its fills; the studio
 * works that out and shows the contrast so the choice is never a guess.
 *
 * Preview only for now: it does not persist. Wiring "apply to this client"
 * writes the accent to the client's config (client_configs.theme).
 */

const INK = "#1B0D02";
const WHITE = "#FFFFFF";
// The hub's two light surfaces, so contrast is read against what text sits on.
const PAPER = "#F6F3F0";

type Rgb = { r: number; g: number; b: number };

function parseHex(hex: string): Rgb | null {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function normaliseHex(hex: string): string | null {
  const rgb = parseHex(hex);
  if (!rgb) return null;
  return `#${[rgb.r, rgb.g, rgb.b].map((c) => c.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function relativeLuminance({ r, g, b }: Rgb): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 2.2 contrast ratio between two hex colours (1–21). */
function contrastRatio(a: string, b: string): number {
  const ra = parseHex(a);
  const rb = parseHex(b);
  if (!ra || !rb) return 1;
  const la = relativeLuminance(ra);
  const lb = relativeLuminance(rb);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** The text colour (ink or white) with the better contrast on a background. */
function bestTextOn(bg: string): string {
  return contrastRatio(bg, WHITE) >= contrastRatio(bg, INK) ? WHITE : INK;
}

type OnMode = "auto" | "light" | "dark";

type Preset = { id: string; name: string; accent: string };

const PRESETS: Preset[] = [
  { id: "wella", name: "Wella Professionals", accent: "#BB0C2F" },
  { id: "campfire", name: "Campfire", accent: "#FFA11A" },
  { id: "ink", name: "Mono", accent: "#1B0D02" },
  { id: "azure", name: "Azure", accent: "#2361CE" },
  { id: "forest", name: "Forest", accent: "#237649" },
  { id: "grape", name: "Grape", accent: "#8B2CE2" },
];

type Pairing = {
  label: string;
  note: string;
  fg: string;
  bg: string;
  /** AA threshold: 4.5 for body text, 3.0 for large text and UI. */
  need: number;
  kind: "text" | "ui";
};

export function BrandThemeStudio() {
  const [accent, setAccent] = useState("#BB0C2F");
  const [hexDraft, setHexDraft] = useState("#BB0C2F");
  const [onMode, setOnMode] = useState<OnMode>("auto");
  const hexInputId = useId();

  const onAccent =
    onMode === "light" ? WHITE : onMode === "dark" ? INK : bestTextOn(accent);
  // Accent used as text/links on a light surface.
  const accentText = accent;

  const pairings: Pairing[] = useMemo(
    () => [
      { label: "Text on accent", note: "Buttons, active nav, badges", fg: onAccent, bg: accent, need: 4.5, kind: "text" },
      { label: "Accent text & links", note: "On white cards", fg: accentText, bg: WHITE, need: 4.5, kind: "text" },
      { label: "Accent text & links", note: "On the paper background", fg: accentText, bg: PAPER, need: 4.5, kind: "text" },
      { label: "Accent as UI", note: "Borders, meters, icons", fg: accent, bg: WHITE, need: 3.0, kind: "ui" },
    ],
    [accent, accentText, onAccent],
  );

  const autoOn = bestTextOn(accent);
  const autoLabel = autoOn === WHITE ? "white" : "dark";

  function commitHex(value: string) {
    const normalised = normaliseHex(value);
    if (normalised) {
      setAccent(normalised);
      setHexDraft(normalised);
    } else {
      setHexDraft(value);
    }
  }

  function pickColour(value: string) {
    const normalised = normaliseHex(value) ?? value;
    setAccent(normalised);
    setHexDraft(normalised);
  }

  const previewVars = {
    "--bt-accent": accent,
    "--bt-on": onAccent,
    "--bt-text": accentText,
  } as React.CSSProperties;

  return (
    <div className="bt-studio">
      {/* Controls */}
      <div className="bt-panel">
        <div className="bt-field">
          <label className="hub-card-label" htmlFor={hexInputId}>
            Accent colour
          </label>
          <div className="bt-pick">
            <input
              type="color"
              className="bt-swatch-input"
              aria-label="Accent colour picker"
              value={accent}
              onChange={(e) => pickColour(e.target.value)}
            />
            <input
              id={hexInputId}
              type="text"
              className="hub-input bt-hex"
              inputMode="text"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={7}
              value={hexDraft}
              onChange={(e) => commitHex(e.target.value)}
              onBlur={() => setHexDraft(accent)}
            />
          </div>
        </div>

        <div className="bt-field">
          <span className="hub-card-label">Presets</span>
          <div className="bt-presets">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`bt-preset${accent === p.accent.toUpperCase() ? " is-active" : ""}`}
                onClick={() => pickColour(p.accent)}
                aria-pressed={accent === p.accent.toUpperCase()}
              >
                <span className="bt-preset-dot" style={{ background: p.accent }} aria-hidden="true" />
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="bt-field">
          <span className="hub-card-label">Text on the accent</span>
          <div className="hub-seg" role="group" aria-label="Text colour on the accent fill">
            {(
              [
                ["auto", `Auto (${autoLabel})`],
                ["light", "White"],
                ["dark", "Dark"],
              ] as [OnMode, string][]
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                className={`hub-seg-btn${onMode === mode ? " is-active" : ""}`}
                aria-pressed={onMode === mode}
                onClick={() => setOnMode(mode)}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="hub-subline">
            Auto picks whichever passes contrast. {autoLabel === "white" ? "White" : "Dark"} text reads
            best on this accent.
          </p>
        </div>
      </div>

      {/* Live preview of the retinted hub */}
      <div className="bt-preview-wrap">
        <span className="hub-card-label">Live preview</span>
        <div className="bt-preview" style={previewVars}>
          <aside className="bt-side">
            <div className="bt-brand">
              <span className="bt-mark" aria-hidden="true">W</span>
              <span className="bt-brand-name">Wella One</span>
            </div>
            <nav className="bt-nav" aria-hidden="true">
              <span>Home</span>
              <span className="is-active">Campaigns</span>
              <span>Reports</span>
              <span>Approvers</span>
            </nav>
          </aside>
          <div className="bt-main" aria-hidden="true">
            <div className="bt-row">
              <h4 className="bt-h">Make It Strong</h4>
              <span className="bt-badge">Live</span>
            </div>
            <div className="bt-meter"><span style={{ width: "69%" }} /></div>
            <div className="bt-figrow">
              <div>
                <span className="bt-fig">2.1M</span>
                <span className="bt-delta">+26%</span>
              </div>
            </div>
            <p className="bt-body">
              Your December report is <a className="bt-link">ready to view</a>.
            </p>
            <div className="bt-actions">
              <span className="bt-btn">Approve</span>
              <span className="bt-btn-ghost">Request changes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Contrast / accessibility */}
      <div className="bt-panel">
        <span className="hub-card-label">Contrast &amp; accessibility (WCAG 2.2 AA)</span>
        <ul className="bt-contrast">
          {pairings.map((pair, i) => {
            const ratio = contrastRatio(pair.fg, pair.bg);
            const passAA = ratio >= pair.need;
            const passAAA = ratio >= (pair.kind === "text" ? 7 : 4.5);
            return (
              <li key={i} className="bt-contrast-row">
                <span className="bt-cc-chips" aria-hidden="true">
                  <span className="bt-cc-chip" style={{ background: pair.bg, color: pair.fg }}>Aa</span>
                </span>
                <span className="bt-cc-meta">
                  <span className="bt-cc-label">{pair.label}</span>
                  <span className="hub-subline">{pair.note}</span>
                </span>
                <span className="bt-cc-ratio hub-tabular">{ratio.toFixed(2)}:1</span>
                <span
                  className={`bt-verdict is-${passAA ? "pass" : "fail"}`}
                  aria-label={`AA ${passAA ? "pass" : "fail"}`}
                >
                  {passAA ? <Check size={13} strokeWidth={2.5} aria-hidden="true" /> : <X size={13} strokeWidth={2.5} aria-hidden="true" />}
                  <span aria-hidden="true">AA</span>
                </span>
                <span
                  className={`bt-verdict is-${passAAA ? "pass" : "muted"}`}
                  aria-label={`AAA ${passAAA ? "pass" : "fail"}`}
                >
                  {passAAA ? <Check size={13} strokeWidth={2.5} aria-hidden="true" /> : <Minus size={13} strokeWidth={2.5} aria-hidden="true" />}
                  <span aria-hidden="true">AAA</span>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="hub-subline">
          AA needs 4.5:1 for body text and 3:1 for large text and UI. Fails aren&apos;t blocked, but
          fix them before a client sees the hub.
        </p>
      </div>
    </div>
  );
}

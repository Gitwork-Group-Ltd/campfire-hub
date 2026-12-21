# Campfire: DESIGN.md

> The golden rules for anything designed or built in the Campfire name: product UI, marketing pages, emails, decks and social. Version 0.1, generated 2026-12-01 from Campfire's design tokens in Foundry by Gitwork. When this file and anything else disagree, this file wins.

**Brand:** Creative-led influencer and social marketing agency for beauty, lifestyle and FMCG brands. Stop chasing culture. Start leading it. UK English, plain and direct.

## How to use this file (people and AI assistants)

Put this file at the root of the repo (or in the assistant's project instructions) and treat it as a hard constraint, not a suggestion.

- **MUST** means always. **NEVER** means not once, not even to make a layout work.
- Use only the values in the tables below. If a design needs something that isn't here (a new colour, a new size, a new radius), **stop and ask**; do not invent one, approximate one or pull one from a framework default.
- Reference tokens through the CSS custom properties in [CSS variables](#css-variables), never as raw values scattered through the code.
- Before finishing any piece of work, run the [checklist](#before-you-ship) at the end of this file.

## The golden rules

1. **Colour:** use only the colours in the palette below. NEVER introduce a new hex, a tint, or a framework palette colour (no default Tailwind `blue-500`, no `#000`/`#fff` unless they are listed).
2. **Signature colour:** Amber (`#FFA11A`) is the brand's signature. Use it for feature panels, standout figures and key highlights, on dark text. Flame (`#F14A01`) is for strong emphasis and timeline blocks only. Accent only: keep each under ~10% of a product screen. NEVER put white text on Amber; use Ink/Espresso.
3. **Type:** use only `DM Sans`, `Libre Caslon Text`, `Caveat`. DM Sans leads (Bold for big display headings, Regular for body). Libre Caslon is reserved for standout figures and short stage names. Caveat is a sparing handwritten aside. Fallback: `Arial, sans-serif`. NEVER add another typeface.
4. **Type sizes:** only the sizes in the type scale (`65px`, `72px`, `56px`, `28px`, `18px`, `16px`, `14px`, `12px`), each with its own weight and line height. NEVER set an in-between size.
5. **Spacing:** every margin, padding and gap comes from the 4px spacing scale (`4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `40px`, `48px`, `64px`). NEVER use an off-scale value like 13px or 22px.
6. **Corners:** only the radii listed (lg `40px`, md `20px`, sm `8px`, pill `9999px`). Keep one radius per component type across a screen.
7. **Elevation:** only the listed 2 shadows. NEVER hand-roll a box-shadow.
8. **Buttons:** only the 5 button variants below, each on the surfaces it lists. NEVER restyle a button ad hoc.
9. **Contrast:** text MUST meet WCAG 2.2 AA (4.5:1 body, 3:1 large text and UI). If a palette pairing fails, use another listed pairing; NEVER lighten or darken a colour to fix it.
10. **Logo:** follow the logo rules below exactly. NEVER recolour, stretch, rotate, outline, add effects to or redraw the logo.
11. **Voice:** all copy follows the brand line above. Use UK English spelling (colour, organise, centre).

## Colour

### Primary

Signature palette from the Campfire credentials deck.

| Name | Hex | Role | Use it for |
| --- | --- | --- | --- |
| Amber | `#FFA11A` | signature | The Campfire highlight: feature panels, standout figures, active states, key highlights. Accent only, ~10% of a screen. Never white text on it; use Ink/Espresso. |
| Amber Hover | `#E8900F` | signature-hover | Hover and pressed state for Amber fills. |
| Flame | `#F14A01` | emphasis | Strong emphasis and timeline blocks. Large text / UI only on white (3.66:1), never body text. |
| Espresso (Ink) | `#1B0D02` | text | Warm near-black for all primary text, dark surfaces and the primary button. Use instead of #000. |
| Accent Text | `#B23A00` | accent-text | Accessible burnt-amber for accent text and links on light backgrounds (6:1). Amber and Flame fail as body text. |

### Secondary

| Name | Hex | Role | Use it for |
| --- | --- | --- | --- |
| Amber Tint | `#FFBD57` | accent | Lighter amber for subtle fills and glows. Never for text. |
| Cocoa | `#3D2E22` | surface / text-secondary | Raised dark surface, and secondary text on light (11:1). |
| Taupe | `#7A6B5E` | text-muted | Secondary detail, captions and placeholders on white (5.2:1). |
| Beacon Red | `#FD4634` | product | Beacon (formerly Compass) product colour and the Spark logo mark. |
| Creator Lab Purple | `#8B2CE2` | product | Creator Lab product colour. |
| VibeCheck Blue | `#2361CE` | product | VibeCheck product colour. |
| Spark Orange | `#FF7700` | product | Spark product colour. A product hue only, not the brand lead. |

### Neutrals

| Name | Hex | Role | Use it for |
| --- | --- | --- | --- |
| Paper | `#F6F3F0` | background | Default warm page background. |
| Light 200 | `#FAF7F4` | surface | Raised panels on Paper. |
| Light 300 | `#F5F0EC` | surface | Subtle fills, table stripes. |
| Light 400 | `#EBE4DE` | divider | Dividers on Paper, disabled fills. |
| White | `#FFFFFF` | surface | Cards, inputs, menus. |
| Black | `#000000` | text | Maximum-contrast headings on light, where Espresso is not dark enough. |

## Typography

- **Display / headings:** DM Sans Bold (700)
- **Body / labels:** DM Sans (400 / 500)
- **Featured figures and stage names:** Libre Caslon Text (reserved)
- **Aside:** Caveat (sparing)
- **Fallback stack:** `Arial, sans-serif`

| Role | Font | Weight | Size | Line height | Letter spacing | Case | Use it for |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Featured figure | "Libre Caslon Text" | 400 italic | 32–48px | 1 | — | — | Standout figures and short stage names only. Never body or labels. |
| Marketing display | "DM Sans" | 700 | 65px | 1 | -0.04em | — | Big display headings (fluid 42–65px). |
| Marketing H1 | "DM Sans", Arial, sans-serif | 600 | 72px | 1.1 | -0.06em | — | Website hero headings (fluid 44–72px). |
| Marketing H2 | "DM Sans", Arial, sans-serif | 600 | 56px | 1.1 | -0.06em | — | Website section headings (fluid 36–56px). |
| Page title | "DM Sans", Arial, sans-serif | 600 | 28px | 1.29 | -0.02em | — | Product UI: one per page (24px on mobile). |
| Section title | "DM Sans", Arial, sans-serif | 600 | 18px | 1.44 | — | — | Product UI: card and panel headings. |
| Body large | "DM Sans", Arial, sans-serif | 400 | 16px | 1.5 | — | — | Intros, empty states. |
| Body | "DM Sans", Arial, sans-serif | 400 | 14px | 1.57 | — | — | Default product UI text. |
| Label | "DM Sans", Arial, sans-serif | 500 | 14px | 1.43 | — | — | Buttons, inputs, navigation. |
| Caption | "DM Sans", Arial, sans-serif | 500 | 12px | 1.33 | — | — | Meta, timestamps, axis labels. |
| Data large | "DM Sans", Arial, sans-serif | 600 | 28px | 1.14 | — | — | KPI figures. Always tabular numerals. |

Use each role for what it says. NEVER use a display size for body copy or fake a heading with bold body text.

## Spacing

Base unit: **4px**. Every space is one of these steps:

| Token | Value |
| --- | --- |
| `1` | 4px |
| `2` | 8px |
| `3` | 12px |
| `4` | 16px |
| `5` | 20px |
| `6` | 24px |
| `8` | 32px |
| `10` | 40px |
| `12` | 48px |
| `16` | 64px |

The smallest gap is 4px. Tap targets MUST be at least 44×44px whatever the spacing around them.

## Corner radius

| Token | Value |
| --- | --- |
| `lg` | 40px |
| `md` | 20px |
| `sm` | 8px |
| `pill` | 9999px |

## Elevation (shadows)

| Name | CSS | Use it for |
| --- | --- | --- |
| Float | `0 10px 15px -3px rgb(27 13 2 / 0.08), 0 4px 6px -4px rgb(27 13 2 / 0.06)` | Floating layers only: menus, modals, toasts. Cards are flat with a 1px border. |
| Focus ring | `0 0 0 2px #FFFFFF, 0 0 0 4px #1B0D02` | Visible keyboard focus on every interactive element. |

## Components

### Buttons

| Variant | Class | Background | Text | Border | Hover | Surfaces | Use it for |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primary | — | `#1B0D02` | `#FFFFFF` | — | `#2F2B2D` | light | Pill. One primary action per view. |
| Brand call to action | — | `#FFA11A` | `#1B0D02` | — | `#E8900F` | light, dark | Pill. Rare: the single most important brand moment. Text is always Ink, never white. |
| Secondary | — | `transparent` | `#1B0D02` | `1px solid rgb(27 13 2 / 0.2)` | `#F5F0EC` | light | Pill. Cancel and secondary actions. |
| Secondary on dark | — | `transparent` | `#FFFFFF` | `1px solid #FFFFFF` | `rgb(255 255 255 / 0.1)` | dark | Pill. Secondary actions on Ink or Surface Dark. |
| Destructive | — | `transparent` | `#B91C1C` | `1px solid #B91C1C` | `#FEF2F2` | light | Pill. Always confirmed through a Modal. |

One primary button per view. Every button MUST have a visible focus state and a disabled state.

### Inputs

| State | Border | Focus ring | Background | Text | Note |
| --- | --- | --- | --- | --- | --- |
| Default | `1px solid rgb(27 13 2 / 0.2)` | — | `#FFFFFF` | `#1B0D02` | 8px radius, 44px tall (36px compact). Dropdowns use @elements/Select only. |
| Hover | `1px solid #888079` | — | — | — | — |
| Focus | `1px solid #1B0D02` | `0 0 0 2px #FFFFFF, 0 0 0 4px #1B0D02` | — | — | — |
| Error | `1px solid #B91C1C` | — | — | `#1B0D02` | Error message below in #B91C1C, announced to screen readers. |
| Disabled | — | — | `#F5F0EC` | `#888079` | Not-allowed cursor. |

Every input has a visible label (placeholders are not labels) and shows its error in words, not colour alone.

### Badges

| Label | Group | Background | Text | Border |
| --- | --- | --- | --- | --- |
| Hot | Spark trend status | `linear-gradient(270deg, #E10E0E 0%, #F59E0B 100%)` | `#FFFFFF` | — |
| One to watch | Spark trend status | `#02AAA4` | `#FFFFFF` | — |
| High growth | Spark trend status | `#F59E0B` | `#FFFFFF` | — |
| Good growth | Spark trend status | `#01A9DB` | `#FFFFFF` | — |
| Moderate | Spark trend status | `#5475E5` | `#FFFFFF` | — |
| Steady | Spark trend status | `#8646F4` | `#FFFFFF` | — |
| Unchanged | Spark trend status | `#6B7280` | `#FFFFFF` | — |
| NEW | Product tab badge (to recolour to brand, see DESIGN.md §12) | `rgb(55 88 249 / 0.10)` | `#3758F9` | — |
| BETA | Product tab badge (to recolour to brand, see DESIGN.md §12) | `rgb(55 88 249 / 0.10)` | `#3758F9` | — |

### Alerts

| Alert | Background | Text | Border | Use it for |
| --- | --- | --- | --- | --- |
| Info | `#FAF7F4` | `#1B0D02` | `1px solid rgb(27 13 2 / 0.2)` | Neutral notices. |
| Warning / stale data | `#FFFBEB` | `#78350F` | `1px solid #FDE68A` | Data out of date, offline, partial results. |
| Error | `#FEF2F2` | `#991B1B` | `1px solid #FECACA` | Something failed; always say what to do next. |
| Success | `#F0FDF4` | `#166534` | `1px solid #BBF7D0` | Confirmations. |

### Empty states

Background `#FFFFFF`, a 1px dashed stroke in `rgb(27 13 2 / 0.2)`. Say what will appear and how to add the first one.

## Logo

- Give the logo clear space of equal to the height of the logo mark on every side (proposed) on every side.
- Place the logo on a background with strong contrast so it stays legible.
- On light surfaces, use the dark-text version (e.g. spark-logo-dark-text.svg, campfire-logo.svg).
- On dark surfaces, use the light-text version (e.g. spark-logo-light-text.svg).
- Never place the logo below its minimum size (print at 8mm tall, screen at 24px tall (full lockup) and collapsedsidebarmark at 32px (mark only, Spark)).

| On this surface | Use |
| --- | --- |
| light | Dark-text version (e.g. spark-logo-dark-text.svg, campfire-logo.svg) |
| dark | Light-text version (e.g. spark-logo-light-text.svg) |

Use only the official SVGs in docs/brand/logos. Never recolour, stretch, outline, rotate or recreate in type. Product logos on their own product; Campfire as the 'Powered by Campfire' endorsement. No reversed or icon-only Campfire logo exists yet. Compass is renamed Beacon; no Beacon logo exists yet.

## Do and don't

**Do**

- Lead with Amber as the signature; reserve Flame for strong emphasis.
- Use DM Sans Bold for headings; Libre Caslon only for standout figures.
- Keep the standard corner radius across a screen.
- Give the logo clear space and strong contrast.
- Keep to the spacing scale so screens stay uncrowded.
- Keep decorative glow, handwriting and oversized figures away from operational tables.

**Don't**

- Do not recolour, stretch or add effects to the logo.
- Do not introduce colours from outside the palette.
- Do not mix in typefaces other than DM Sans, Libre Caslon Text and Caveat.
- Do not put white text on Amber, or small Flame/Amber text on white.
- Do not drop text below AA contrast.
- Do not crowd screens by breaking the spacing scale.

## CSS variables

Paste this once into the global stylesheet, then use `var(--…)` everywhere. These names are the contract between design and code.

```css
:root {
  /* Brand signature */
  --cf-amber: #FFA11A;
  --cf-flame: #F14A01;
  --cf-espresso: #1B0D02;
  --cf-cocoa: #3D2E22;
  --cf-taupe: #7A6B5E;
  --cf-black: #000000;
  /* Working accent aliases. --cf-orange is the lead accent hook (now Amber) and
   * the single variable a client's theme may retint. */
  --cf-orange: #FFA11A;
  --cf-orange-ember: #E8900F;
  --cf-orange-300: #FFBD57;
  --cf-orange-text: #B23A00;
  --cf-ink: #1B0D02;
  --cf-ink-secondary: #3D2E22;
  --cf-ink-muted: #7A6B5E;
  /* Neutrals */
  --cf-paper: #F6F3F0;
  --cf-light-200: #FAF7F4;
  --cf-light-300: #F5F0EC;
  --cf-light-400: #EBE4DE;
  --cf-white: #FFFFFF;
  --cf-surface-dark: #3D2E22;
  --cf-border: color-mix(in srgb, #1B0D02 20%, transparent);
  /* Products */
  --cf-spark: #FF7700;
  --cf-beacon: #FD4634;
  --cf-creator-lab: #8B2CE2;
  --cf-vibecheck: #2361CE;
  /* Type */
  --cf-font-sans: "DM Sans", Arial, sans-serif;
  --cf-font-serif: "Libre Caslon Text", "Times New Roman", serif;
  --cf-font-script: "Caveat", cursive;
  /* Shape */
  --cf-radius-sm: 8px;
  --cf-radius-md: 20px;
  --cf-radius-lg: 40px;
  --cf-radius-pill: 9999px;
  /* Spacing (4px base) */
  --cf-space-1: 4px;
  --cf-space-2: 8px;
  --cf-space-3: 12px;
  --cf-space-4: 16px;
  --cf-space-5: 20px;
  --cf-space-6: 24px;
  --cf-space-8: 32px;
  --cf-space-10: 40px;
  --cf-space-12: 48px;
  --cf-space-16: 64px;
  /* Elevation */
  --cf-shadow-float: 0 10px 15px -3px rgb(27 13 2 / 0.08), 0 4px 6px -4px rgb(27 13 2 / 0.06);
  --cf-focus-ring: 0 0 0 2px #FFFFFF, 0 0 0 4px #1B0D02;
}
```

## Still to confirm

These groups were read from the source with less than full confidence. Use them as written, and flag anything that looks wrong rather than correcting it yourself:

- **alerts:** low confidence
- **inputs:** low confidence
- **buttons:** medium confidence
- **shadows:** low confidence
- **spacing:** low confidence
- **logoRules:** medium confidence
- **emptyState:** medium confidence

## Before you ship

- [ ] Every colour is a palette token (search the diff for raw hex values).
- [ ] Only DM Sans, Libre Caslon Text and Caveat appear, at type-scale sizes.
- [ ] Every space is on the spacing scale.
- [ ] Corners use the listed radii, one per component type.
- [ ] Buttons are listed variants, one primary per view, with focus and disabled states.
- [ ] Text passes WCAG 2.2 AA contrast; nothing relies on colour alone.
- [ ] It works at 390px wide with no sideways scroll, and every tap target is at least 44×44px.
- [ ] The logo has its clear space and is the right version for the surface.
- [ ] Anything not covered here was asked about, not invented.

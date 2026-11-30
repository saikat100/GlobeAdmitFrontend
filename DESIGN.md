---
name: GlobeAdmit
description: A study-abroad services marketplace built as a baggage-tag counter: drenched cobalt, white notched tags, signal orange for actions.
colors:
  cobalt: "#1636ae"
  cobalt-deep: "#0d2166"
  cobalt-night: "#08153f"
  cobalt-bright: "#2f5bf2"
  cobalt-mid: "#5d82ff"
  cobalt-pale: "#8fadff"
  cobalt-mist: "#dde7ff"
  cobalt-wash: "#eef3ff"
  signal: "#ff6b14"
  signal-hover: "#ff8a3a"
  signal-deep: "#e4530a"
  ink: "#0b1230"
  tag-stock: "#ffffff"
  slate-text: "#2d3858"
  slate-muted: "#4f5b82"
  slate-line: "#d9e0f0"
  page-ground: "#f5f7fd"
  success: "#12784a"
  success-wash: "#cdeedd"
  warning: "#d99a00"
  warning-wash: "#ffefb8"
  danger: "#c01f36"
  danger-wash: "#ffdde0"
  info: "#0f66a5"
  info-wash: "#d6ecfa"
typography:
  display:
    fontFamily: "Archivo, Hanken Grotesk, sans-serif"
    fontSize: "clamp(3.25rem, 10vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.005em"
    fontVariation: "font-stretch 62%, uppercase"
  operate-title:
    fontFamily: "Archivo, Hanken Grotesk, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0em"
    fontVariation: "font-stretch 62%, uppercase"
  headline:
    fontFamily: "Archivo, Hanken Grotesk, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
    fontVariation: "font-stretch 88%"
  body:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Archivo, Hanken Grotesk, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.06em"
    fontVariation: "font-stretch 80%, uppercase"
  code:
    fontFamily: "DM Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    letterSpacing: "0.04em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.signal-hover}"
  button-outline:
    backgroundColor: "{colors.tag-stock}"
    textColor: "{colors.cobalt}"
    rounded: "{rounded.lg}"
    padding: "10px 20px"
  wordmark-light:
    backgroundColor: "{colors.tag-stock}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
    padding: "6px 12px"
  wordmark-dark:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.tag-stock}"
    padding: "6px 12px"
  tag:
    backgroundColor: "{colors.tag-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  stat-tile:
    backgroundColor: "{colors.tag-stock}"
    textColor: "{colors.ink}"
    typography: "{typography.operate-title}"
    padding: "20px"
  nav-item-active:
    backgroundColor: "{colors.tag-stock}"
    textColor: "{colors.cobalt-deep}"
    padding: "10px 12px"
  input:
    backgroundColor: "{colors.tag-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "10px 12px"
  code-tile:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.cobalt-pale}"
    typography: "{typography.display}"
---

# Design System: GlobeAdmit

## Overview

**Creative North Star: "The Tag Counter"**

Studying abroad is a journey with a route, a status and a destination, so every service is a checked-baggage routing tag and the product is a tag counter, not a brochure. The public site is drenched cobalt with white tag stock laid on it; the signed-in dashboards keep the same world but run calmer: a pale ground, white panels, ink type, cobalt as structure and orange only where something can be done.

The system refuses the trust-blue SaaS look (pale hero, grid of icon cards, gradient text). Recognisable with the content removed: a cobalt field, white notched tags, giant condensed three-letter category codes, and one orange button.

**Key Characteristics:**
- Cobalt ground, white tag stock, black ink on the tags, pale blue secondary text on cobalt (never grey).
- Signal orange is reserved for the primary action on a screen (buttons, the search action, the live/hover tag).
- Category codes (VIS, UNI, LEG, TRN, IMM, INS) are the system's signature graphic.
- Booking status speaks the tag's vocabulary and carries an icon and a pointed shape, never colour alone.
- Public pages persuade (display scale); dashboards operate (condensed titles, dense but calm).

## Colors

A drenched cobalt field, white stock, one hot signal colour, and cobalt-tinted neutrals.

### Primary
- **Cobalt** (#1636ae): the ground of the public site, the navbar, auth panel, active nav-item colour on light sidebars, the booking "current stage" block, chart line colour. Token: `indigo-700` / `primary-700` (the legacy `indigo-*` and `primary-*` classes are the cobalt ramp).
- **Cobalt Night** (#08153f): dark sidebar (admin, agency) and footer ground.
- **Cobalt Deep** (#0d2166): shadows and text on pale cobalt chips.
- **Cobalt Mid / Pale / Mist / Wash** (#5d82ff / #8fadff / #dde7ff / #eef3ff): the tint scale used for "Confirmed" in charts, pale text on cobalt, selected rows, hover fills.

### Secondary
- **Signal Orange** (#ff6b14, hover #ff8a3a, deep #e4530a): the primary action only: "Find a service", "Book Now", "Get Started", the default button, the hovered category tag, the selection highlight. Token: `purple-*` / `violet-*` classes are remapped to this ramp (legacy class names; there is no purple in the product).

### Neutral
- **Ink** (#0b1230): body text and type on tags.
- **Tag Stock** (#ffffff): tags, panels, inputs.
- **Page Ground** (#f5f7fd): dashboard background.
- **Slate ramp** (slate-text #2d3858, slate-muted #4f5b82, slate-line #d9e0f0): all greys are tinted toward cobalt.

### Status (semantic scales, used for status badges and charts)
- **Success** (#12784a), **Warning** (#d99a00 as chart fill, #8a5c00 text-safe), **Danger** (#c01f36), **Info** (#0f66a5); each with a pale wash (success #cdeedd, warning #ffefb8, danger #ffdde0, info #d6ecfa).
- Chart status colours: Pending = warning, Confirmed = cobalt-mid, In progress = cobalt, Completed = success, Cancelled = danger, Rejected = slate-muted, Refunded = cobalt-pale. Always paired with a text legend (name, count, share).

### Named Rules
**The One Action Rule.** Orange marks what the user can do next. It never marks a state (active nav, a chart series, a status). If two orange things compete on a screen, one is wrong.
**The Tinted Grey Rule.** No neutral grey; every neutral leans cobalt.

## Typography

**Display Font:** Archivo (variable, width axis 62-125%), condensed caps
**Body Font:** Hanken Grotesk
**Label/Mono Font:** DM Mono, for codes and booking references only

**Character:** Archivo at 62% width, uppercase, is the baggage-label voice; Hanken Grotesk keeps reading text warm and plain for non-native readers. Fonts are self-hosted woff2 (Latin and Latin-ext).

### Hierarchy
- **Display** (800, clamp(3.25rem, 10vw, 6rem), 0.9, 62% width, uppercase): public hero and page banners.
- **Operate title** (800, 2rem to 2.25rem, 1.0, 62% width, uppercase): dashboard page titles and KPI numerals (`op-title`).
- **Headline** (700, 1rem to 1.25rem, 88% width): panel and section headings, card titles.
- **Body** (400/500, 0.875rem to 1.125rem, 1.6): copy, capped near 70ch on articles.
- **Label** (700, 0.75rem, 0.06em, 80% width, uppercase): status stages and table headers.
- **Code** (DM Mono 500, 0.75rem, 0.04em): booking references (GAD-...), category codes on chips.

### Named Rules
**The Mono Is For Codes Rule.** DM Mono appears only on codes and references. Counts, dates and prose use Hanken Grotesk.
**The No Eyebrow Rule.** No small uppercase kicker above headings. The only small mono labels are the real field labels on the home boarding-pass bar (CATEGORY, SERVICE), at 12px.

## Layout

Public pages: full-bleed cobalt banner, then content in a 7xl (80rem) container with 16/24/32px gutters. The home hero is left-anchored with a full-width rail of six hanging tags under a boarding-pass search bar. Dashboards: a fixed 16rem sidebar from `lg`, a 4rem header, content padded 16/24/32px, KPI tiles in a 1/2/4 column grid, panels in 1/2 columns. Below `md`, data tables become stacked label/value rows (`stack-table`): the first cell is the row title, remaining cells pair up two across, and the Actions cell spans the row, so status and amount never clip. Touch targets are 44px minimum on coarse pointers and phone widths. Spacing follows a 4px base (8, 12, 16, 24, 32).

## Elevation & Depth

Mostly flat with soft, cobalt-tinted shadows; depth comes from tag stock lying on the ground. Shadows follow the clipped outline (via drop-shadow on a wrapper), never hard block offsets.

### Shadow Vocabulary
- **Tag lift** (`drop-shadow(0 14px 14px rgb(5 14 64 / .32)) drop-shadow(0 2px 3px rgb(5 14 64 / .2))`): hanging tags on cobalt.
- **Flat tag** (`drop-shadow(0 4px 8px rgb(13 33 102 / .14))`): cards, stat tiles, wordmark.
- **Card** (`0 2px 8px -2px rgb(13 33 102 / .10), 0 1px 2px rgb(13 33 102 / .06)`): dashboard panels.
- **Elevated / Modal** (`0 10px 24px -8px rgb(13 33 102 / .22)` / `0 28px 60px -12px rgb(8 21 63 / .45)`): menus and dialogs.

### Named Rules
**The No Block Shadow Rule.** No hard offset shadows, no glows.

## Shapes

The notched corner is the system's silhouette. Tags clip their top corners (10 to 16px) and, on hanging tags, punch a hole and side perforations. Panels and inputs are gently rounded (8 to 12px). Status stages are pointed on the right like a tag end. The wordmark chip clips both top corners (10px).

Operate mode applies the notch to exactly one container type: **KPI stat tiles** (top-right corner cut, 14px). Panels stay plainly rounded. The active nav item is a pointed tag (right end arrow-shaped), not a bar.

### Named Rules
**The One Notch Rule.** In dashboards the notched corner belongs to stat tiles only; do not notch panels, buttons or inputs.
**The No Side Stripe Rule.** No one-sided coloured borders; markers are shapes (the pointed active tag), not stripes.

## Components

### Wordmark (interim)
An interim typographic mark, not a designed logo: "GLOBE" in ink (or white) and "ADMIT" in cobalt (on the white chip) or pale cobalt (#bccfff) on the cobalt chip, in Archivo 62% width, uppercase, on a chip with both top corners notched. `tone="light"` is a white chip (on cobalt: navbar, footer, auth panel, dark sidebars); `tone="dark"` is a cobalt chip with white type (on white: light sidebar, mobile auth). Sizes sm/md/lg. The favicon (`public/favicon.svg`) is a cobalt square holding a white tag, an orange base strip and "GA". Replace both when a real logo exists.

### Buttons
- **Shape:** 8px radius, semibold, 44px touch height on phones.
- **Primary:** signal orange (#ff6b14) with ink text, soft orange-tinted shadow; hover #ff8a3a.
- **Outline:** white with 2px cobalt border and cobalt text. Ghost and ghost-neutral for tertiary actions; destructive in danger red.
- **Focus:** 2px cobalt ring with offset (white on cobalt grounds).

### Tag (`tag`, `tag-flat`, `tag-wrap`)
White stock with clipped top corners. `tag` adds the punched hole and side perforation; `tag-flat` drops them. The wrapper `tag-wrap` carries the shadow. Used for service cards, agency cards, blog cards, the search bar, category tags, and the wordmark's sibling chips.

### Category code tile and initials tag (`CodeTile`, `InitialsTag`, `SafeImage`)
The single shared placeholder. A service with no image (or a broken one) shows its three-letter code in huge condensed pale-cobalt type on cobalt. An agency or person without a logo shows initials on a small notched cobalt tag. Blog posts without images collapse the image area. Every image goes through `SafeImage`, which swaps to the fallback on error, so no blank or black panels remain.

### Stage badge (`StatusBadge`, `stage`)
Booking status as a pointed label with icon: Pending (warning wash, clock), Confirmed (cobalt mist, luggage), In progress (solid cobalt, plane), Completed (success wash, check), Cancelled (danger wash, x), Rejected (slate, ban), Refunded (outlined slate, rotate).

### Stat tile (`StatsCard`)
White notched tile, small icon and label, value in Operate title style (Archivo 62%, 2.25rem), optional description. Pale tinted delta chip with arrow and text.

### Panels (`Card`)
White, 12px radius, 1px slate-line border, card shadow, header row with a bottom rule. No nesting of panels; inside a panel, groups are sections separated by rules (see the documents page, grouped by booking with a pale header row).

### Inputs
White, 8px radius, 1px #66729a border, 10/12px padding, cobalt border and 2px cobalt ring on focus, danger red on error. The services sort is one merged select with an icon inside the field.

### Navigation
- **Public navbar:** cobalt, wordmark left, pill links (active = white pill with cobalt text), orange "Get Started".
- **Sidebar (dark for admin and agency, light for client):** active item is a pointed white tag on night cobalt (cobalt tag with white text on the light variant); inactive items are pale cobalt text with a lighter cobalt hover. Counts use white or cobalt chips, not orange.
- **Footer:** cobalt night, wordmark, link columns at 15px (16px on desktop), two-column services list on phones.

### Charts (Recharts)
Linear interpolation (no smoothing overshoot), cobalt line with white active dot, 10% cobalt area fill, text axis labels in slate-muted, a one-line note stating the unit ("Monthly totals...") and flagging the current month as partial. Sparse months are zero-filled client-side. Status donut uses the semantic scale above with a text legend.

## Do's and Don'ts

### Do:
- **Do** use orange only for the primary action on the screen.
- **Do** put the three-letter category code wherever a service needs an identity (cards, chips, placeholders, booking rows); fall back to agency initials only when the category is unknown.
- **Do** keep dashboards calm: pale ground, white panels, Archivo condensed titles, cobalt structure.
- **Do** state units and partial periods in chart notes, and keep a text legend beside every colour key.
- **Do** switch tables to stacked rows below 768px using `stack-table` with a `data-label` on every cell (empty label for the Actions cell).
- **Do** wrap every remote image in `SafeImage` with a CodeTile, InitialsTag or collapsed fallback.

### Don't:
- **Don't** use orange for active navigation, chart series or status.
- **Don't** add eyebrow labels, gradient text, hard block shadows, nested cards or one-sided coloured borders.
- **Don't** put DM Mono on prose, counts or dates.
- **Don't** use grey neutrals, near-black image squares, or generic "SVC"/"CLT" filler chips.
- **Don't** reuse the sister brand's logo or imagery; the wordmark and favicon here are GlobeAdmit's own interim marks.

## Motion

One authored moment: the home tag rail swings in on its strings and settles (1.4s, ease-out-expo `cubic-bezier(0.16, 1, 0.3, 1)`, 70ms stagger); hovered tags straighten and lift 4px. Other transitions are 150-300ms colour or transform changes, and page content fades in over 250ms. All animation collapses to near-zero under `prefers-reduced-motion`.

## Accessibility

Body text is ink on white or pale cobalt on cobalt (contrast above 7:1); smallest text is 12px and the home boarding-pass labels use #2d3858. Status is communicated by text, icon and shape, never colour alone. Focus rings are 2px (cobalt on light, white on cobalt grounds via `on-ground`). Touch targets are 44px minimum on coarse pointers and phone widths. Charts expose a text summary through `aria-label` and a visible legend. Skip links exist on dashboards.

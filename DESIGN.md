---
name: ORBIT
description: A warm concept hardware studio for modular personal intelligence.
colors:
  joint-ground: "#e3dfd5"
  joint-text: "#625e55"
  joint-track: "#a39d90"
  text-link-rule: "#aaa397"
  paper: "#f5f3ee"
  ink: "#302f2b"
  muted: "#68665f"
  line: "#d2cfc6"
  accent: "#b45d32"
  stone: "#e9e6df"
  hero: "#eeece6"
  button-hover: "#514b40"
  contact: "#d0c8b8"
  contact-text: "#5e5a51"
  exploded: "#e4e0d6"
  pedestal: "#e2dfd6"
  watermark: "#c1bbaf"
  inverse-muted: "#bbb8af"
  material-ground: "#ded9ce"
  ceramic: "#f7f4e9"
typography:
  display:
    fontFamily: "Manrope, 'PingFang SC', 'Microsoft Yahei', sans-serif"
    fontSize: "clamp(52px, 5.7vw, 82px)"
    fontWeight: 400
    lineHeight: 1.03
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Manrope, 'PingFang SC', 'Microsoft Yahei', sans-serif"
    fontSize: "clamp(32px, 3.5vw, 54px)"
    fontWeight: 400
    lineHeight: 1.18
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Manrope, 'PingFang SC', 'Microsoft Yahei', sans-serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Manrope, 'PingFang SC', 'Microsoft Yahei', sans-serif"
    fontSize: "16px"
    lineHeight: 1.8
  label:
    fontFamily: "Manrope, 'PingFang SC', 'Microsoft Yahei', sans-serif"
    fontSize: "12px"
rounded:
  control: "0px"
  circle: "50%"
spacing:
  small: "12px"
  medium: "25px"
  large: "35px"
  section-desktop: "110px"
  section-tablet: "80px"
  section-mobile: "66px"
components:
  joint-range:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    height: "36px"
    width: "100%"
  joint-study:
    backgroundColor: "{colors.joint-ground}"
    padding: "100px 6%"
  text-link:
    padding: "0 0 8px"
    textColor: "{colors.ink}"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "18px 23px"
  button-primary-hover:
    backgroundColor: "{colors.button-hover}"
  button-contact:
    rounded: "{rounded.control}"
    padding: "10px 0"
  button-contact-hover:
    backgroundColor: "{colors.stone}"
  navigation:
    backgroundColor: "{colors.hero}"
    textColor: "{colors.ink}"
    height: "100px"
  module-tab:
    padding: "14px 0"
    textColor: "{colors.ink}"
  finish-option:
    padding: "0 0 12px"
    textColor: "{colors.ink}"
  material-study:
    backgroundColor: "{colors.material-ground}"
  faq-row:
    padding: "25px 0"
    textColor: "{colors.ink}"
---

# Design System: ORBIT

## Overview

**Creative North Star: “The Warm Concept Hardware Studio”**

ORBIT presents experimental wearable hardware with the calm of an industrial-design studio. Warm chalk surfaces, satin product renders, restrained graphite typography and fine rules create a comfortable but distinctly technical environment. The physical object leads; diagrams and finish studies support it. The sculptural edition adds an oversized tilted hero, an inverse graphite introduction and an inset material panel to give the page more decisive rhythm.

This documents the implemented Next.js / React site and the approved code-led interpretation. Original product imagery and the official combined ORBIT logo from `public/brand` remain authoritative; preserve its native aspect ratio rather than reconstructing it with text. The user rejected neon and domestic lifestyle staging. Both English and Chinese receive the same hierarchy and interaction quality.

**Key Characteristics:**
- Large, isolated product silhouettes and generous editorial space.
- Quiet warm neutrals with a sparse clay accent.
- Flat interface surfaces and ambient depth confined to product staging.
- Visible concept status and honest research language.

## Colors

Warm mineral neutrals surround satin metal without competing with it. Frontmatter is the normative color reference; root CSS properties remain the implementation source.

### Primary
- **Clay accent (`accent`):** concept-status dots, focus outlines and navigation or text-link hover states. Keep its area small so product photography remains dominant.

### Neutral
- **Joint ground (`joint-ground`) and joint text (`joint-text`):** warm mechanism-study stage and its supporting copy. **Joint track (`joint-track`)** defines the fine range rail; **text-link rule (`text-link-rule`)** underlines the study continuation.
- **Chalk (`paper`):** page and navigation background.
- **Graphite (`ink`):** headings, primary controls, selected underlines and body text.
- **Warm gray (`muted`):** supporting copy, captions and research disclaimers.
- **Fine rule (`line`):** separators, unselected structures and connection diagrams.
- **Studio stone (`stone`):** material studies and secondary-control hover.
- **Hero chalk (`hero`), exploded-study ground (`exploded`), pedestal (`pedestal`):** tonal separation of product stages.
- **Oatmeal (`contact`) and contact text (`contact-text`):** closing contact region.
- **Inverse muted (`inverse-muted`):** supporting copy on the graphite introduction.
- **Material ground (`material-ground`):** inset warm material-study panel. Inside `.materials`, `--muted` is scoped to the existing `contact-text` value (`#5e5a51`) to maintain contrast for supporting copy and captions.
- **Watermark (`watermark`) and ceramic (`ceramic`):** material-study annotation and finish swatch.
- **Warm graphite hover (`button-hover`):** primary action feedback.

## Typography

**Display and body font:** Manrope, with PingFang SC and Microsoft Yahei Chinese fallbacks, then sans-serif. Regular-weight, tightly tracked headings are balanced against relaxed body leading. Avoid imposing Latin uppercase tracking on Chinese prose.

- **Display:** frontmatter display role for hero headings; 56px at tablet and 50px / 1.04 at mobile.
- **Headline:** fluid section titles; preserve intentional two-line compositions when translations allow.
- **Title:** module headings, reduced to 27px on mobile.
- **Body:** 16px base with 1.8 leading; most supporting section copy is 14px, introduction copy is 18px desktop and 16px mobile.
- **Labels:** 12px controls; contextual captions and concept qualifications range from 9px to 11px. Do not use these caption sizes for main reading content.
- **Official logo:** use the supplied combined artwork at 112 × 33px in desktop navigation and 102 × 30px on mobile. Footer width is 100px with automatic height. Never re-typeset the wordmark.
- **Section accents:** introduction title uses `clamp(32px,3.6vw,55px)`; contact title uses `clamp(40px,4.6vw,68px)` and 42px on mobile.

## Layout

Desktop navigation is 100px tall with 6% gutters and shares the hero background without a divider. The hero uses a 44% / 56% grid and a 790px height, increasing to 850px above 1600px. Its heading starts 90px below the hero top. The render expands to 135% of its stage, with a -17% left margin and -90px top margin; its controlled crop and tilt make it a sculpture rather than a small catalog image. The former pedestal is hidden.

General sections retain 110px / 7% padding. The inverse introduction uses 85px vertical padding; the system uses 125px, a 1.3fr / 1fr grid and a 470px minimum image stage. The enlarged joint study is 115% wide and rotated -9 degrees. The material panel is inset by 3%, uses a 1.25fr / 1fr grid and a 650px minimum stage, with a 120% image rotated 12 degrees. Vision spacing expands to 145px above and 120px below, and its central connection node is 185px.

At tablet widths (701–1000px), the hero is 700px, its render expands to 145%, and the system grid becomes 1.1fr / 1fr. At 700px and below, the header becomes 80px, the logo 102 × 30px, and the navigation opens at top 80px. The hero becomes content-height with a 360px cropped stage and 112% render; columns stack, system padding becomes 70px, the material inset becomes 4%, and the connection node becomes 110px. General mobile sections retain 66px / 6% padding. Validate both languages at 1440px and 390px.

The concealed-joint study uses a 0.85fr / 1.35fr split with 6% gap, 100px / 6% padding and a 4:3 image stage. At 1100px and above its copy is sticky at 120px with 80px top padding; at 700px and below it stacks with 65px / 6% padding and a 15px gap. Controls are capped at 440px, and the caption at 470px. Its heading uses `clamp(36px,3.6vw,56px)`, settling at 36px on mobile; body copy is 14px / 1.9 with a 370px maximum width.

## Elevation & Depth

The interface is flat: dividers and warm tonal regions establish structure. Product staging alone uses ambient shadows. The hero render has `filter: drop-shadow(15px 38px 25px #514a3d25)`. The former elliptical pedestal is hidden; do not bring it back as an active design element. Avoid applying these effects to navigation, tabs or FAQ rows.

## Shapes

Primary and contact controls use square corners. Circular status dots, material swatches and the personal-agent connection node echo the orbit symbol. Major image regions and content sections retain square edges. Fine 1px rules separate regions; selected module tabs use a 2px underline. Do not turn every section into a rounded card.

## Components

### Buttons

Quiet and precise. The primary action pairs graphite with chalk, 18px / 23px padding, square corners and a right arrow; hover transitions to warm graphite over .2s. Mobile padding is 15px / 19px. The contact control uses a thin bottom rule, 10px vertical padding and stone hover. All keyboard focus uses a 2px clay outline with 6px offset.

### Navigation

An integrated official logo, 12px navigation links with 40px gaps, language toggle and contact action share the hero ground. Links become clay on hover. Mobile hides the contact control and exposes an accessible menu button; preserve `aria-expanded` and a visible focus state. The EN / 中文 switch updates the complete page.

### Module Explorer

Fine underlined tabs identify the module above a title, explanatory copy and research note. The detail panel has 40px top padding; do not repeat the module name in a redundant symbol row. The active underline is graphite; hover is clay. Preserve tab roles, selected state, roving tab index and arrow/Home/End navigation. The content panel reserves height to minimize layout movement.

### Concealed-Joint Study

A demonstrable mechanism supports the product story between the introduction and proposed modules. The hero annotation links directly to `#structure`. Twenty-one lazy-loaded original Blender frames share a 4:3 stage, with opacity selecting one frame at a time and multiply blending preserving the warm ground. Only the selected image has descriptive alternative text; inactive frames are hidden from assistive technology.

Use a labeled native range input with minimum 0, maximum 20 and step 1; expose the translated frame count through `aria-valuetext`. A tabular numeric count and Start / Flex labels make the interaction legible. The control is 36px high with a 2px rail, circular graphite thumb and clay focus outline at 5px offset. Preserve touch, mouse and keyboard scrubbing. There is no automatic playback, invented angle readout or claim of tested mechanical performance. The caption identifies the motion as an illustrative structural rendering.

A restrained 13px continuation link uses a bottom rule, 8px bottom padding and clay hover. Presentation rationale is recorded in `docs/design-references.md`; reference sites inform storytelling, not product claims or copied assets.

### Material Studies

A large product image and oversized low-contrast material notation sit beside editorial copy. Circular satin-silver and warm-white swatches pair with readable labels. Selection is communicated by an underline and `aria-pressed`, not by color alone. Finish changes use a .6s fade and 8px upward entrance. Materials remain explicitly conceptual.

### FAQ Rows

Native details/summary elements form a flat ruled list. The 14px plus loses its vertical stroke when expanded. Summary padding is 25px vertically; supporting answers are muted 14px copy.

### Product Stage and Connection Diagram

Keep transparent original renders large and unboxed, allowing deliberate cropped silhouettes. Hero motion is a 12s sculptural loop, moving from -15 to -10 degrees with an 18px upward drift; annotations stay subordinate. The connection diagram uses fine horizontal rules and one outlined circular ORBIT node. Under reduced-motion preferences, disable all animations and transitions and use immediate scrolling.

## Do's and Don'ts

- **Do** let the actual industrial design, original symbol and product renders lead.
- **Do** preserve generous whitespace, warm tonal layers and fine rules.
- **Do** label architecture, material finishes and agent integrations as explorations.
- **Do** maintain keyboard operation, visible focus and reduced-motion behavior.
- **Do** check Chinese line wraps and mobile navigation alongside English.
- **Don't** introduce neon, cyberpunk glow or domestic lifestyle props.
- **Don't** imply verified engineering, medical capabilities or commercial availability.
- **Don't** add heavy UI shadows, decorative gradients or generic rounded-card grids.

### Official brand artwork
Use `public/brand/orbit-logo.svg`, copied unchanged from the official `Brand/logo-new.svg`, for the header, footer and branded diagram. Never typeset a substitute wordmark. `orbit-symbol.svg` preserves the original symbol path for compact decorative use. Header lockup is 136 × 40 px (119 × 35 px on mobile); preserve its aspect ratio.

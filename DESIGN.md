---
name: ORBIT
description: A warm concept hardware studio for modular personal intelligence.
colors:
  paper: "#f5f3ee"
  ink: "#302f2b"
  muted: "#68665f"
  line: "#d2cfc6"
  accent: "#b45d32"
  stone: "#e9e6df"
  hero: "#eeece6"
  button-hover: "#514b40"
  contact: "#ddd8cc"
  contact-text: "#5e5a51"
  exploded: "#eae7df"
  pedestal: "#e2dfd6"
  watermark: "#cbc7bd"
  ceramic: "#f7f4e9"
typography:
  display:
    fontFamily: "Manrope, 'PingFang SC', 'Microsoft Yahei', sans-serif"
    fontSize: "clamp(46px, 4.6vw, 72px)"
    fontWeight: 400
    lineHeight: 1.1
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
  control: "4px"
  circle: "50%"
spacing:
  small: "12px"
  medium: "25px"
  large: "35px"
  section-desktop: "110px"
  section-tablet: "80px"
  section-mobile: "66px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "17px 23px"
  button-primary-hover:
    backgroundColor: "{colors.button-hover}"
  button-contact:
    rounded: "{rounded.control}"
    padding: "11px 16px"
  button-contact-hover:
    backgroundColor: "{colors.stone}"
  navigation:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    height: "88px"
  module-tab:
    padding: "14px 0"
    textColor: "{colors.ink}"
  finish-option:
    padding: "0 0 12px"
    textColor: "{colors.ink}"
  material-study:
    backgroundColor: "{colors.stone}"
  faq-row:
    padding: "25px 0"
    textColor: "{colors.ink}"
---

# Design System: ORBIT

## Overview

**Creative North Star: “The Warm Concept Hardware Studio”**

ORBIT presents experimental wearable hardware with the calm of an industrial-design studio. Warm chalk surfaces, satin product renders, restrained graphite typography and fine rules create a comfortable but distinctly technical environment. The physical object leads; diagrams and finish studies support it.

This documents the implemented Next.js / React site and the approved code-led interpretation. Original product imagery and the ORBIT symbol remain authoritative. The user rejected neon and domestic lifestyle staging. Both English and Chinese receive the same hierarchy and interaction quality.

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
- **Chalk (`paper`):** page and navigation background.
- **Graphite (`ink`):** headings, primary controls, selected underlines and body text.
- **Warm gray (`muted`):** supporting copy, captions and research disclaimers.
- **Fine rule (`line`):** separators, unselected structures and connection diagrams.
- **Studio stone (`stone`):** material studies and secondary-control hover.
- **Hero chalk (`hero`), exploded-study ground (`exploded`), pedestal (`pedestal`):** tonal separation of product stages.
- **Oatmeal (`contact`) and contact text (`contact-text`):** closing contact region.
- **Watermark (`watermark`) and ceramic (`ceramic`):** material-study annotation and finish swatch.
- **Warm graphite hover (`button-hover`):** primary action feedback.

## Typography

**Display and body font:** Manrope, with PingFang SC and Microsoft Yahei Chinese fallbacks, then sans-serif. Regular-weight, tightly tracked headings are balanced against relaxed body leading. Avoid imposing Latin uppercase tracking on Chinese prose.

- **Display:** frontmatter display role for hero headings; 48px at tablet and 46px / 1.12 at mobile.
- **Headline:** fluid section titles; preserve intentional two-line compositions when translations allow.
- **Title:** module headings, reduced to 27px on mobile.
- **Body:** 16px base with 1.8 leading; most supporting section copy is 14px, introduction copy is 18px desktop and 16px mobile.
- **Labels:** 12px controls; contextual captions and concept qualifications range from 9px to 11px. Do not use these caption sizes for main reading content.
- **Wordmark:** 19px with .3em tracking, reduced to 16px in mobile navigation.

## Layout

Desktop navigation is 88px tall with 4.5% horizontal gutters. The hero uses a 43% / 57% copy/product grid, viewport-relative height bounded by 740px and 920px. Sections use 110px vertical and 7% horizontal padding. Editorial content pairs use asymmetric two-column grids; the system pairs a 1.1fr product study with a 1fr module panel and 7% gap. Product stages are spacious rather than tiled into generic cards.

At 1000px and below, navigation becomes 76px and sections use 80px / 5% padding. At 700px and below, navigation is 72px, sections use 66px / 6%, columns stack, and the hero becomes content-height with a 360px product stage. The collapsed menu opens below the header. At 1600px and above, section gutters maintain a central 1400px content region. Validate both languages at 1440px and 390px.

## Elevation & Depth

The interface is flat: dividers and warm tonal regions establish structure. Product staging alone uses ambient shadows. The hero render has `filter: drop-shadow(0 35px 22px #70695c24)`; the elliptical pedestal has `box-shadow: 0 25px 50px #b3ac9e50`. Avoid applying these effects to navigation, tabs or FAQ rows.

## Shapes

Controls use modest 4px corners. Circular status dots, material swatches and the personal-agent connection node echo the orbit symbol. Major image regions and content sections retain square edges. Fine 1px rules separate regions; selected module tabs use a 2px underline. Do not turn every section into a rounded card.

## Components

### Buttons

Quiet and precise. The primary action pairs graphite with chalk, 17px / 23px padding, 4px corners and a right arrow; hover transitions to warm graphite over .2s. Mobile padding is 14px / 19px. The contact control uses a thin outline and stone hover. All keyboard focus uses a 2px clay outline with 6px offset.

### Navigation

A restrained horizontal wordmark, links, language toggle and contact action. Links become clay on hover. Mobile hides the contact control and exposes an accessible menu button; preserve `aria-expanded` and a visible focus state. The EN / 中文 switch updates the complete page.

### Module Explorer

Fine underlined tabs sit above a symbol, title, explanatory copy and research note. The active underline is graphite; hover is clay. Preserve tab roles, selected state, roving tab index and arrow/Home/End navigation. The content panel reserves height to minimize layout movement.

### Material Studies

A large product image and oversized low-contrast material notation sit beside editorial copy. Circular satin-silver and warm-white swatches pair with readable labels. Selection is communicated by an underline and `aria-pressed`, not by color alone. Finish changes use a .6s fade and 8px upward entrance. Materials remain explicitly conceptual.

### FAQ Rows

Native details/summary elements form a flat ruled list. The 14px plus loses its vertical stroke when expanded. Summary padding is 25px vertically; supporting answers are muted 14px copy.

### Product Stage and Connection Diagram

Keep transparent original renders large and unboxed. Hero motion is a subtle 9s floating loop; annotations stay subordinate. The connection diagram uses fine horizontal rules and one outlined circular ORBIT node. Under reduced-motion preferences, disable all animations and transitions and use immediate scrolling.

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

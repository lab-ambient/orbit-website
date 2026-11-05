---
name: ORBIT
description: An image-led premium hardware campaign for modular personal intelligence.
colors:
  campaign-ground: "#f5efe7"
  campaign-copy: "#51483f"
  disclosure-text: "#403930"
  disclosure-ground: "#f5efe7e8"
  macro-ground: "#30281f"
  macro-overlay: "#2a241ee8"
  macro-heading: "#fbf7f0"
  macro-copy: "#e2d9cd"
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
    fontSize: "clamp(42px, 4vw, 62px)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Manrope, 'PingFang SC', 'Microsoft Yahei', sans-serif"
    fontSize: "clamp(30px, 2.8vw, 42px)"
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
  campaign-overlay:
    backgroundColor: "{colors.macro-overlay}"
    textColor: "{colors.macro-heading}"
    padding: "24px 30px"
  campaign-disclosure:
    backgroundColor: "{colors.disclosure-ground}"
    textColor: "{colors.disclosure-text}"
    padding: "6px 10px"
  joint-range:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    height: "36px"
    width: "100%"
  joint-study:
    backgroundColor: "{colors.joint-ground}"
    padding: "70px 6%"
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
    backgroundColor: "{colors.campaign-ground}"
    textColor: "{colors.ink}"
    height: "80px"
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

**Creative North Star: “The Premium Hardware Campaign”**

Large, carefully lit product images lead ORBIT’s identity. Quiet typography, warm mineral grounds and compact supporting explanations let the bracelet’s geometry and material detail carry the experience. The user rejected the magazine-like presentation; do not restore the oversized editorial headings or dark introductory essay block.

The supplied combined ORBIT logo remains authoritative. Imagery now deliberately combines AI-generated premium campaign images with original Blender product and joint studies. Campaign provenance is recorded in `public/images/campaign-provenance.json`: these are concept illustrations, not manufactured prototype photographs; ceramic and textile finishes are unvalidated explorations. Preserve the warm technical character, bilingual content and accessible interactive mechanism study.

**Key Characteristics:**
- Full-bleed product campaign and macro material imagery.
- Small, calm headings and concise product navigation.
- Warm neutral surfaces and restrained graphite controls.
- Clear generated-image disclosure and honest concept status.

## Colors

Warm mineral neutrals surround satin metal without competing with it. Frontmatter is the normative color reference; root CSS properties remain the implementation source.

### Primary
- **Clay accent (`accent`):** concept-status dots, focus outlines and navigation or text-link hover states. Keep its area small so product photography remains dominant.

### Neutral
- **Campaign ground and copy:** pale warm ivory and warm charcoal for the integrated header and hero.
- **Disclosure ground and text:** translucent ivory badge and darker text identify generated concept imagery.
- **Macro ground, overlay, heading and copy:** warm dark brown image fallback and translucent text panel with ivory text.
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

**Display and body font:** Manrope, with PingFang SC and Microsoft Yahei Chinese fallbacks, then sans-serif. Keep headings regular-weight and restrained; photography provides the visual drama.

- **Display:** hero `clamp(42px,4vw,62px)` at 1.08 leading; 42px mobile.
- **Headline:** joint, system, finish-study, vision and FAQ titles use `clamp(30px,2.8vw,42px)`.
- **Product statement:** centered 32px title with -.025em tracking, 29px mobile; 14px body with 540px maximum width.
- **Macro overlay:** 34px heading and 12px supporting text, reduced to 29px and 11px on mobile.
- **Body:** 16px base with 1.8 leading; hero copy is 14px desktop and 13px mobile; joint copy is 14px / 1.9.
- **Labels:** 12px controls; secondary research captions 9–11px. Do not use caption sizes for principal reading content.
- **Official logo:** supplied combined artwork at 112 × 33px desktop and 102 × 30px mobile. Footer width 100px, automatic height. Never re-typeset it.

## Layout

The 80px desktop header shares the campaign hero’s pale ground. The full-bleed hero is `min(57vw,820px)` high with a 610px minimum. Its image covers the stage; copy sits at top 22%, left 6%, capped at 37% width. Keep the image’s intentionally quiet left area behind the text. The generated-image disclosure sits bottom-right. A short centered product statement follows with 70px / 8% padding, replacing the former dark introduction.

The macro campaign image is `min(60vw,760px)` high. Its text panel sits 6% from the left and bottom, with 24px / 30px padding and 440px maximum width. The concealed-joint study uses a 0.85fr / 1.35fr split, 6% gap and 70px / 6% padding, with a 4:3 frame stage. At 1100px and above its copy is sticky at 120px. Controls are capped at 440px and captions at 470px.

The system retains a 1.3fr / 1fr grid and enlarged joint render. Finish studies retain their inset material panel. Vision spacing is 80px above and 75px below, with a 125px connection node and 45px diagram top margin.

At 700px and below, the header is 72px and navigation opens below it. Hero copy becomes a normal-flow block with 35px / 6% / 25px padding above a 350px image crop, positioned at 73% horizontally. The macro image becomes 460px tall with a 56% crop; its text panel spans the bottom edge with 22px / 6% padding. Product-statement padding becomes 50px / 7%, joint-study padding 55px / 6%, and the mechanism layout stacks. Vision uses 60px / 6% padding and a 100px node. Validate 1440px and 390px layouts in both languages.

## Elevation & Depth

Image lighting and material detail provide the depth. The active hero is a static campaign image, without CSS floating motion or a pedestal. Interface surfaces remain flat and use fine rules. The macro panel uses a translucent dark background to support readable text over photography. Original render styling in other studies must stay subordinate to the campaign images.

## Shapes

Primary and contact controls use square corners. Circular status dots, material swatches and the personal-agent connection node echo the orbit symbol. Major image regions and content sections retain square edges. Fine 1px rules separate regions; selected module tabs use a 2px underline. Do not turn every section into a rounded card.

## Components

### Buttons

Quiet and precise. The primary action pairs graphite with chalk and square corners; the campaign hero uses 15px / 19px padding, 12px type and a 28px arrow gap and a right arrow; hover transitions to warm graphite over .2s. Mobile padding is 15px / 19px. The contact control uses a thin bottom rule, 10px vertical padding and stone hover. All keyboard focus uses a 2px clay outline with 6px offset.

### Navigation

An integrated official logo, 12px navigation links with 40px gaps, language toggle and contact action share the campaign ground. Links become clay on hover. Mobile hides the contact control and exposes an accessible menu button; preserve `aria-expanded` and a visible focus state. The EN / 中文 switch updates the complete page.

### Module Explorer

Fine underlined tabs identify the module above a title, explanatory copy and research note. The detail panel has 40px top padding; do not repeat the module name in a redundant symbol row. The active underline is graphite; hover is clay. Preserve tab roles, selected state, roving tab index and arrow/Home/End navigation. The content panel reserves height to minimize layout movement.

### Concealed-Joint Study

A demonstrable mechanism supports the product story between the introduction and proposed modules. The mechanism study remains addressable at `#structure`; do not restore the removed floating hero annotations. Twenty-one lazy-loaded original Blender frames share a 4:3 stage, with opacity selecting one frame at a time and multiply blending preserving the warm ground. Only the selected image has descriptive alternative text; inactive frames are hidden from assistive technology.

Use a labeled native range input with minimum 0, maximum 20 and step 1; expose the translated frame count through `aria-valuetext`. A tabular numeric count and Start / Flex labels make the interaction legible. The control is 36px high with a 2px rail, circular graphite thumb and clay focus outline at 5px offset. Preserve touch, mouse and keyboard scrubbing. There is no automatic playback, invented angle readout or claim of tested mechanical performance. The caption identifies the motion as an illustrative structural rendering.

A restrained 13px continuation link uses a bottom rule, 8px bottom padding and clay hover. Presentation rationale is recorded in `docs/design-references.md`; reference sites inform storytelling, not product claims or copied assets.

### Material Studies

A large product image and oversized low-contrast material notation sit beside editorial copy. Circular satin-silver and warm-white swatches pair with readable labels. Selection is communicated by an underline and `aria-pressed`, not by color alone. Finish changes use a .6s fade and 8px upward entrance. Materials remain explicitly conceptual.

### FAQ Rows

Native details/summary elements form a flat ruled list. The 14px plus loses its vertical stroke when expanded. Summary padding is 25px vertically; supporting answers are muted 14px copy.

### Campaign Images and Connection Diagram

Use `campaign-hero.webp` as a full-bleed image with concise copy in its deliberately empty left area. On mobile, stack copy above the image and preserve the product through the explicit crop. Keep the generated-concept disclosure visible. The macro material campaign uses `campaign-materials.webp` and a dark translucent text overlay. Do not treat its ceramic or textile treatment as a confirmed product specification.

Original Blender renders still support the finish and structural studies. The connection diagram remains a fine-rule diagram around the official logo. Disable animations and transitions under reduced-motion preferences; the campaign hero and user-scrubbed mechanism do not autoplay.

## Do's and Don'ts

- **Do** let product geometry and premium generated campaign imagery lead, while preserving the official logo.
- **Do** preserve generous whitespace, warm tonal layers and fine rules.
- **Do** label architecture, material finishes and agent integrations as explorations.
- **Do** maintain keyboard operation, visible focus and reduced-motion behavior.
- **Do** check Chinese line wraps and mobile navigation alongside English.
- **Don't** introduce neon, cyberpunk glow or domestic lifestyle props.
- **Don't** imply verified engineering, medical capabilities or commercial availability.
- **Don't** add heavy UI shadows, decorative gradients or generic rounded-card grids.
- **Don't** restore magazine-like oversized type, the dark intro or animated isolated hero.
- **Do** distinguish generated campaign imagery from original Blender structural studies and retain provenance disclosures.

### Official brand artwork
Use `public/brand/orbit-logo.svg`, copied unchanged from the official `Brand/logo-new.svg`, for the header, footer and branded diagram. Never typeset a substitute wordmark. `orbit-symbol.svg` preserves the original symbol path for compact decorative use. Header lockup is 136 × 40 px (119 × 35 px on mobile); preserve its aspect ratio.

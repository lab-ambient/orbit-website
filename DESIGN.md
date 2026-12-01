---
name: ORBIT
description: An image-led premium hardware campaign for modular personal intelligence.
colors:
  graphite-finish: "#44423f"
  warm-white-finish: "#eee5d5"
  wear-ground: "#ded6ca"
  wear-overlay: "#f7f4efe8"
  wear-mobile-ground: "#e9e1d5"
  wear-text: "#5c554b"
  study-caption-ground: "#f5efe799"
  campaign-ground: "#f4efe7"
  campaign-copy: "#51483f"
  disclosure-text: "#5c554b"
  disclosure-ground: "#f5efe799"
  macro-ground: "#30281f"
  macro-overlay: "#29241de8"
  macro-heading: "#fbf7f0"
  macro-copy: "#e2d9cd"
  paper: "#f7f4ef"
  ink: "#302f2b"
  muted: "#68665f"
  line: "#d2cfc6"
  accent: "#b45d32"
  stone: "#e9e3d8"
  hero: "#eeece6"
  button-hover: "#514b40"
  contact: "#d0c8b8"
  contact-text: "#5e5a51"
  exploded: "#ebe4da"
  material-ground: "#ebe4da"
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

**Creative North Star: “The Soft Hardware Campaign”**

Premium generated concept imagery leads the experience. The hero is a high-contrast backlit film-style image of a slender hand reaching in from the right, wearing the band in the prototype's satin pearl surface. The supporting studies express rounded modular geometry through matte ceramic, fine technical textile and soft graphite surfaces. The user explicitly rejected stainless-steel appearance and the previous magazine aesthetic. Keep typography quiet and images confident; exclude silver, chrome and brushed metal from active product imagery. The hero's satin sheen comes from the prototype and is the only exception to the matte finish.

The official combined ORBIT logo remains authoritative. All six current product images are AI-generated concept studies; geometry references do not validate materials, fit or construction. Provenance lives in `public/images/soft-provenance.json`. The former metallic renders and 21-frame joint scrubber are not part of the current interface.

**Key Characteristics:**
- Full-bleed backlit hand hero and tactile macro imagery.
- A generated wear study adds human scale without domestic staging.
- Compact typography, warm neutral surfaces and flat controls.
- Clear concept disclosure, bilingual content and keyboard accessibility.

## Colors

Frontmatter is normative. Warm paper and stone frame the nonmetallic material palette. Graphite and warm-white finish swatches identify the two selectable visual studies. Warm charcoal supports body copy; clay remains a sparse hover and focus accent. The macro overlay is translucent dark brown with ivory text. The wear overlay is translucent paper with warm dark text and becomes a solid warm surface on mobile. Assembly and finish captions use a translucent pale ground. Within `.materials`, scoped muted text uses `#5e5a51` for contrast.

## Typography

Manrope, with PingFang SC and Microsoft Yahei Chinese fallbacks, then sans-serif. Regular-weight, tightly tracked headings support imagery without dominating it.

- Hero: `clamp(42px,4vw,62px)`, 1.08 leading; 42px on mobile.
- Main section headings: `clamp(30px,2.8vw,42px)`.
- Centered statement: 32px with -.025em tracking; 29px mobile.
- Macro overlay: 34px heading and 12px copy; 29px and 11px mobile.
- Wear overlay: 30px / 1.2 heading, 13px copy and 10px qualification; heading becomes 27px mobile.
- Body: 16px base / 1.8 leading; supporting copy typically 14px.
- Labels: controls 12px; secondary captions 9–11px, never principal reading content.
- Official logo: 107 × 33px desktop and 98 × 30px mobile in the header, using `orbit-logo-header.svg`; 100px wide footer using the supplied artwork. Preserve native aspect ratios.

## Layout

The 80px desktop header is fixed and transparent over the hero; past 8px of scroll, or with the mobile menu open, it fades to the solid `#f4efe7` ground with a fine bottom rule. The hero is `100svh` high, the visible screen height, with a 460px minimum; its full-bleed image uses cover and a 15% horizontal crop on the `#fdf9f5` ground. At aspect ratios of 5:4 and taller, above 700px wide, copy stacks over the image, cropped at 58% with a 48px top fade, so the product stays clear of the text. Copy sits top 22%, left 6%, capped at 37% width. A generated-image disclosure sits bottom-right, inset equally from both edges: 22px, or 15px at 700px and below, matching the 15px inset of the study and finish image captions. The centered statement uses 60px / 8% padding.

The macro image is `min(60vw,760px)` high; its overlay sits 6% from the left and bottom with 24px / 30px padding and a 460px maximum width. The following wear campaign is inset 20px, with the same image-height rule. Its overlay sits top 6%, right 4%, with 25px / 30px padding and 360px maximum width.

System padding is 85px vertically. The system grid is 1.25fr / 1fr with 6% gap and 40px top margin. The assembly image fills a 4:3 frame with no rotation or blend mode. Finish studies use a matching 1.25fr / 1fr grid, 20px outer inset and 4:3 image stage; image crop is 70% horizontally. Copy uses 50px / 12% padding. Vision uses 70px / 65px vertical padding; FAQ uses 60px / 65px.

At 700px and below, header height is 72px. The hero stays `100svh` high with a 540px minimum; copy stacks above an image that fills the remaining height, cropped at 52% horizontally with a 48px top fade. The macro image is 460px high with a bottom-width overlay. Wear imagery is 430px high, cropped at 42%, with 12px outer inset and a separate text block below. System columns stack with 25px gap and 60px / 6% section padding. Finish studies have 12px inset, a 350px image and 35px / 7% / 45px copy padding. Vision and FAQ use 55px / 6%, and the statement uses 45px / 7%. Validate 1440px and 390px in both languages.

## Elevation & Depth

Generated lighting, diffuse microtexture and material detail provide depth. The hero is static; no floating animation, pedestal or hard metal reflections. Interface surfaces remain flat, structured by tonal changes and fine rules. Translucent overlays keep text legible over imagery.

## Shapes

Keep broad rounded product segments, precise seams and soft edges in imagery. UI buttons remain square-cornered. Circular finish swatches and the outlined connection node echo ORBIT geometry. Fine 1px rules and selected 2px tab underlines organize the interface without generic rounded-card grids.

## Components

### Navigation and Actions

Use the official combined logo with links, language toggle and contact action in one row at `clamp(13px, .98vw, 15px)`. Mobile exposes an accessible menu with `aria-expanded`. The hero action uses graphite on paper, 16px / 22px padding, `clamp(14px, .98vw, 15px)` text and 28px arrow gap. Hover shifts to warm graphite. Keyboard focus is a 2px clay outline with 6px offset. The contact action is plain text with a 13px diagonal arrow set 7px away; hover shifts it to clay and nudges the arrow.

### Campaign Images

The active asset set is `hero.webp`, `porcelain-hero.webp`, `soft-materials.webp`, `wear-sky.webp`, `ceramic-assembly.webp` and `graphite-study.webp`. Keep clear concept disclosures. The hero keeps the whole hand and band in frame, with the band snug on the wrist; `porcelain-hero.webp` now serves only the Warm white finish study; macro imagery emphasizes ceramic and textile tactility. The wear image is a generated fit exploration, not proof of a manufactured product. Preserve readable overlay contrast and mobile crops. The earlier campaign images and metallic Blender studies are superseded.

### Module Explorer

The generated ceramic-shell and graphite-carrier assembly is illustrative, not engineering evidence. Pair it with keyboard-operable module tabs, selected underlines, a 40px top-padded detail panel and research note. Preserve tab roles, arrow/Home/End behavior and roving focus. Do not reintroduce the removed joint range control or its metallic frames.

### Finish Studies

The two options are **Soft graphite** and **Warm white**. Use flat graphite and warm-white circular swatches, readable labels, selected underlines and `aria-pressed`. Switch between the graphite study and `porcelain-hero.webp`. Images fill their stage without rotation; selection uses a .5s ease-out reveal. Materials remain explicitly unconfirmed.

### FAQ and Connection Diagram

Native details/summary rows use fine separators, a plus-to-minus indicator and muted supporting copy. The personal-agent diagram retains fine connecting rules and the official logo in an outlined circular node; it describes an exploratory direction. Respect reduced-motion preferences by disabling animations, transitions and smooth scrolling.

### Closing: Orbit Ring and Subscribe

The contact section closes the page on the solid header's tone (`#f4efe7`), centered, a light band just off the paper; a fine rule divides it from the footer: an uppercase eyebrow, the heading and lead, a band-shaped image ring, and one action block: the subscribe row with a single small line under it (the note on the left, a "Talk to the team" mail link on the right, both aligned to the form's edges). The section is not forced into one screen; it keeps generous spacing around a two-line heading. The ring wraps 20 square-cornered, near-square cards (`clamp(190px,26vw,720px)` wide, 48vw on phones). Card width also sets the ring's radius, so it must stay at least about 23vw for the ring to run past both edges around a CSS 3D cylinder. Each card is built from six thin slices turned along the curve, so the photo itself bends and its top and bottom edges arc like a fisheye. A short lens (perspective 1.5× the radius, 1.3× on phones), a low eye level (72%) and a −4° roll make the band rise to the right; the ring runs past both screen edges and is hard-cut there, with about four and a half cards in view. It turns on its own at about 4°/s and eases to a stop while a mouse hovers. While hovered, a two-finger horizontal trackpad swipe or a drag turns it; vertical scrolling always stays with the page. On touch screens it keeps turning and a horizontal swipe takes over with inertia. After any gesture the auto-turn eases back in 1.2s later. Under reduced motion it never turns on its own but still follows gestures. Card images come from `public/images/ring/` in ring order (card 0 faces the viewer first). Cards without an image stay grey placeholders (`#d8d4cb` / `#cfcac0`). The subscribe row is an email field with a graphite button in one square-cornered outline. It is visual only: submitting sends and stores nothing and says so.

## Do's and Don'ts

- **Do** lead with premium generated concept imagery and the official logo.
- **Do** retain provenance and qualify material, fit and assembly explorations.
- **Do** preserve keyboard access, visible focus, reduced motion and bilingual mobile layouts.
- **Don't** use stainless steel, silver, chrome or brushed metal in active product imagery; only the hero may carry the prototype's satin pearl sheen.
- **Don't** restore the removed joint scrubber or old metallic product frames.
- **Don't** restore oversized magazine typography, the dark introduction or floating isolated hero.
- **Don't** introduce neon, domestic props, generic card grids or unsupported engineering claims.

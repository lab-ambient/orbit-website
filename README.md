# ORBIT

A bilingual concept website for ORBIT, a modular wearable exploration by Ambient Interactive Intelligence. Built with Next.js, React and TypeScript; statically exported with self-hosted fonts and local product imagery.

## Development

```sh
npm ci
npm run dev
```

## Production

```sh
npm run build
```

Deploy the generated `out/` directory on any static host. For a GitHub Pages project path, build with `NEXT_PUBLIC_BASE_PATH=/orbit-website npm run build`. Use an empty base path for a custom domain or root deployment. Publishing the repository does not itself activate hosting.

## Verification

`npm run typecheck` checks TypeScript. With the development server running on port 3000, `node scripts/check.mjs` exercises bilingual copy, module tabs, material selection, FAQ and mobile navigation using Playwright and saves screenshots under `.impeccable/review/`.

## Product truth and assets

ORBIT is a concept in structural research. Module capabilities, materials and finishes are exploratory; this website makes no medical, production, battery-life or availability claims. Contact links open a real email draft; no personal information is collected by the site. The subscribe form is a visual placeholder that sends and stores nothing until a subscription service is connected.

Current product imagery is AI-generated concept artwork. The hero is based on the user's prototype wrist photo; the supporting studies are based on the original ORBIT segmented bracelet silhouette and use matte ceramic, technical textile and graphite finishes. None of these are confirmed production materials. Exact generation prompts and reference roles are in `public/images/soft-provenance.json`. The prior metallic renders and frame-based joint interaction have been replaced. Manrope is distributed through @fontsource under its bundled OFL license.

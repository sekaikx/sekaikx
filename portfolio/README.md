# Otto’s portfolio

[sekaikx.vercel.app](https://sekaikx.vercel.app) is a static site. Serve this directory with `python -m http.server 8090` for development.

- `index.html` contains project links, services, contact information and the brief form.
- `assets/js/sculpture.js` renders three interactive parametric sculptures with WebGL. The trefoil image stays visible when WebGL or JavaScript is unavailable. Reduced motion starts with rotation paused.
- `assets/js/site.js` handles navigation, GitHub activity and composing the project brief in the visitor’s email client.
- `assets/inter.woff2` is the Latin subset of Inter. See [the font license](assets/inter-license.txt).
- Project images come from [WorldSignal](https://github.com/sekaikx/WorldSignal), [Lifeline](https://github.com/sekaikx/lifeline) and [ForgeSkills](https://github.com/sekaikx/ForgeSkills).

Vercel serves this folder. The root `vercel.json` refreshes the contribution chart on deployment with `tools/contributions.mjs`. The chart stays hidden when data is unavailable. Run `node tools/og-image.mjs` against the local server with Playwright installed to refresh the social preview.

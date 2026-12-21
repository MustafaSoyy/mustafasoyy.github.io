# AccessLens

A privacy-first color contrast studio for designers, developers and students.

**Live demo:** https://mustafasoyy.github.io/accesslens/

## Features
- WCAG 2.2 contrast ratios for opaque sRGB colors, with AA/AAA text thresholds and non-text contrast guidance.
- Interactive foreground/background preview and HEX validation.
- Suggestion engine searches toward black and white and chooses the closest passing candidate on those paths by RGB distance.
- Exportable JSON and clipboard reports.
- Responsive, keyboard-operable interface with no external runtime dependencies or data collection by the application.

## Run locally
From the repository root, run `python -m http.server 8000` and open http://localhost:8000/accesslens/ . A local server is required for ES modules.

## Test
Run `node --test accesslens/core.test.mjs` with Node.js 20 or newer.

## Architecture
- `core.mjs`: pure functions for validation, sRGB linearization, relative luminance, contrast and color suggestion.
- `index.html`: responsive UI and browser-only interaction.
- `core.test.mjs`: deterministic unit tests.

## Scope
This tool assesses individual opaque color pairs, not full WCAG compliance. It does not analyze images, gradients, alpha blending or complete websites. The suggestion algorithm is a heuristic, not a globally optimal perceptual color search.

Reference: [W3C WCAG 2.2 contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

Created for Mustafa Soy's public portfolio.

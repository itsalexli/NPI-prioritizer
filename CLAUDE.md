# CLAUDE.md

Context for Claude Code working in this repo.

## What this is
A Vite + React + TypeScript single-page app that reproduces Alex Li's NPI Service Readiness case model (Excel) as an interactive tool. Deployed as a static site on Vercel.

## Commands
- `npm run dev` start the dev server
- `npm test` run Vitest; **must pass before any commit**
- `npm run build` type-check (`tsc -b`) and build to `dist/`

## Rules
- The scoring logic lives only in `src/lib/scoring.ts`. Components never compute scores themselves.
- `src/lib/scoring.test.ts` pins the Excel results: top five Torpedo 81.7, FieldFox Fluyt 77.3, Falcon 70.2, Meerkat MKAX 67.3, CHI 66.5; picks cover 402 of 895 events, $750K, 100 engineering weeks. If a change alters these, it's a bug unless the model itself is meant to change.
- Readiness (`cal`, `rep`) is stored as a fraction (0.3), shown and entered as a percent (30).
- Decision date default is 2026-12-07.
- Never use em dashes in UI copy or docs; use commas, colons or parentheses.
- Keep the site's own mark and original illustration. Don't add another company's logo, wordmark or product photos.
- Theme colors and the font are CSS variables at the top of `src/styles.css`.
- localStorage key is `npi-prioritizer-v1`; if the `Project` shape changes, migrate saved data in `src/lib/storage.ts` instead of breaking it.

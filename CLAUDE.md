# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault is an online platform for playing games and competing for the highest score. The project is currently a fresh `create-next-app` scaffold (only `app/layout.tsx`, `app/page.tsx` and `app/globals.css` exist), so most of the architecture has yet to be built.

Work follows **Spec Driven Design** with the `/spec` and `/spec-impl` skills from `Klerith/fernando-skills` (install with `npx skills@latest add Klerith/fernando-skills`). Write a spec before implementing new features.

## Commands

- `npm run dev` starts the dev server (Turbopack) at http://localhost:3000
- `npm run build` makes a production build; `npm start` serves it
- `npm run lint` runs ESLint (flat config: `eslint-config-next` core-web-vitals + typescript)

No test framework is configured yet.

## Stack and configuration

- **Next.js 16.5 (App Router), React 19.3, TypeScript strict, Tailwind CSS v4.** Next.js APIs differ from older versions: check `node_modules/next/dist/docs/` before writing Next.js code (see AGENTS.md).
- `next.config.ts` turns on:
  - `cacheComponents: true`: Cache Components / Partial Prerendering is on. Dynamic data access must be wrapped in `<Suspense>` or cached with `"use cache"`. Read the caching docs before fetching data.
  - `partialPrefetching: true`
  - `experimental.agentFeedback: true`: `next dev` rewrites the managed blocks in `AGENTS.md`. Don't remove them; commit `AGENTS.md` along with your work.
- Tailwind v4 runs through the `@tailwindcss/turbopack` loader configured under `turbopack.rules` for `*.css` (there is no PostCSS config). The theme is defined in CSS (`@theme inline` in `app/globals.css`), not in a `tailwind.config` file.
- Layouts and pages use the global typed props helpers (for example `LayoutProps<"/">`, `PageProps<"/route">`) that Next generates; no import is needed.
- Path alias: `@/*` points to the repo root.
- The README and project docs are written in Spanish.

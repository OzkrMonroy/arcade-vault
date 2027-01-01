## Arcade Vault

Es una plataforma para jugar online y competir por la mayor cantidad de puntos.

## Usa Spec Driven Design

Basado en /spec y /spec-impl

Siguiendo las buenas practicas recomendadas aquí:
https://github.com/Klerith/fernando-skills

## Commands

- `npm run dev` starts the dev server (Turbopack) at http://localhost:3000
- `npm run build` makes a production build; `npm start` serves it
- `npm run lint` runs ESLint (flat config: `eslint-config-next` core-web-vitals + typescript)

No test framework is configured yet.

## Hook de formato

Cada archivo que Claude Code crea o edita en este proyecto pasa por Prettier, se le quitan las líneas en blanco y termina con ESLint (`--fix`). Si quedan problemas, Claude los recibe para corregirlos.

Las líneas en blanco solo se quitan en JS, TS, CSS y JSON. Se conservan dentro de strings y template literals, y en Markdown y YAML, donde tienen significado.

Se configura en `.claude/settings.json` y el script está en `.claude/hooks/format-and-lint.mjs`.

## Skills usadas

```bash
npx skills@latest add Klerith/fernando-skills
npx skills add https://github.com/anthropics/skills --skill frontend-design
```
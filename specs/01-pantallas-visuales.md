# SPEC 01 — Pantallas visuales de Arcade Vault

> **Estado:** Implementado
> **Depende de:** —
> **Fecha:** 2026-12-22
> **Objetivo:** Portar a Next.js App Router las cinco pantallas de `references/templates/` (Biblioteca, Detalle, Reproductor, Acceso y Salón de la Fama) con datos simulados y sin ningún juego real.

---

## Por qué existe esta spec

Las plantillas son un prototipo React 18 con Babel en el navegador y un router por hash.
El proyecto es Next.js 16 con `cacheComponents: true`, así que no se pueden copiar tal cual.
Esta spec fija cómo se traducen: rutas reales, componentes servidor por defecto y cliente solo donde hay interacción.
El tema visual ya está portado en `app/globals.css` (commit `1dff8a6`) y se reutiliza.

---

## Alcance

**Dentro:**

- Navegación superior (`Nav`) con logo, enlaces, contador de créditos, botón de sesión y panel móvil con hamburguesa.
- Pie de página global con el texto de la plantilla.
- Pantalla **Biblioteca** en `/`: hero, buscador por nombre, chips de categoría, grilla de tarjetas con efecto tilt y estado "NO HAY RESULTADOS".
- Pantalla **Detalle** en `/juegos/[id]`: portada, etiquetas, descripción larga, franja de estadísticas, botones "JUGAR AHORA" y "VOLVER AL VAULT", y tabla lateral "MEJORES PUNTUACIONES" (10 filas simuladas).
- Pantalla **Reproductor** en `/juegos/[id]/jugar`: HUD (jugador, puntuación, vidas, nivel), botones PAUSA/REANUDAR, FIN y SALIR, pantalla CRT con arena decorativa, overlay "EN PAUSA" y modal "FIN DEL JUEGO".
- Simulación del Reproductor igual a la plantilla: la puntuación sube con `setInterval` cada 220 ms, el nivel sube según la plantilla y la simulación se detiene en pausa o al terminar.
- Modal de fin: input de iniciales (máx. 10, mayúsculas), "GUARDAR PUNTUACIÓN" escribe en `localStorage` (`av_scores`), "JUGAR DE NUEVO" reinicia y "VOLVER AL VAULT" va a `/`.
- Pantalla **Acceso** en `/auth`: pestañas "INICIAR SESIÓN" / "CREAR CUENTA", campos usuario, correo (solo en crear cuenta) y contraseña, botón "JUGAR COMO INVITADO" y botones sociales decorativos.
- Login simulado: enviar el formulario guarda `{ name }` en `localStorage` (`av_user`) y navega a `/`; "JUGAR COMO INVITADO" borra el usuario y navega a `/`.
- Cerrar sesión: pulsar el botón con el nombre del usuario en `Nav` borra `av_user` (igual que la plantilla).
- Pantalla **Salón de la Fama** en `/salon`: pestañas por juego, podio (2–1–3), tabla de 12 filas simuladas y botón "VOLVER A LA BIBLIOTECA".
- Fila "TU MEJOR MARCA" en el Salón: solo si hay usuario y existe al menos una puntuación suya en `av_scores` para el juego activo; el rango se calcula contra la tabla simulada.
- Página 404 retro (`app/not-found.tsx`) para ids de juego inexistentes y rutas desconocidas.
- Enlace activo en `Nav`: "Biblioteca" activo en `/`, `/juegos/*`; "Salón de la Fama" activo en `/salon`.

**Fuera de alcance (para futuras specs):**

- Cualquier juego jugable real (canvas, lógica, controles de teclado/táctil).
- Autenticación real, backend, base de datos o API.
- OAuth real con Google o GitHub.
- Validación de formularios más allá de lo que hace la plantilla.
- Reflejar búsqueda, categoría o pestaña del Salón en la URL (`searchParams`).
- Sistema real de créditos (el contador queda fijo en `03`).
- Menú desplegable de usuario (el "▾" es decorativo).
- Migrar los estilos de `globals.css` a utilidades Tailwind.
- Tests automatizados.

---

## Modelo de datos

```ts
// lib/games.ts
export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
export type GameColor = "cyan" | "magenta" | "yellow" | "green";

export type Game = {
  id: string;          // slug usado en la URL: "bloque-buster"
  title: string;
  short: string;
  long: string;
  cat: GameCategory;
  cover: string;       // clase CSS: "cover-bricks"
  color: GameColor;
  best: number;
  plays: string;       // "12.4K"
};

export const GAMES: Game[];                         // los 8 juegos de data.jsx, sin cambios
export const CATS: ("TODOS" | GameCategory)[];      // ["TODOS", "ARCADE", "PUZZLE", "SHOOTER", "VERSUS"]
export function getGame(id: string): Game | undefined;
```

```ts
// lib/scores.ts
export type ScoreRow = { rank: number; name: string; score: number; date: string }; // date "DD/MM/2026"

export const PLAYERS: string[];                                  // los 18 nombres de data.jsx
export function seededScores(seed: number, count?: number): ScoreRow[]; // mismo algoritmo determinista
```

```ts
// lib/session.ts (solo cliente)
export type User = { name: string };                // mayúsculas, máx. 10 caracteres, "PLAYER1" si va vacío
export type SavedScore = { game: string; score: number; name: string; at: number }; // at = Date.now()

// Claves de localStorage (las mismas que la plantilla)
const USER_KEY = "av_user";     // JSON de User o ausente
const SCORES_KEY = "av_scores"; // JSON de SavedScore[]
```

Convenciones:

- Las semillas parten de `idSeed(id)` (suma de los códigos de los caracteres del id), exportada desde `lib/scores.ts`: Detalle usa `idSeed(id) * 17 + 3` con 10 filas; Salón usa `idSeed(id) * 23 + 7` con 12 filas.
- Los números se formatean con `toLocaleString("es-ES")`.
- `seededScores` es determinista, así que puede ejecutarse en servidor sin desajustes de hidratación.

---

## Estructura de archivos

```
app/
  layout.tsx                 // (modifica) añade <SessionProvider>, <Nav>, <main className="av-main"> y <Footer>
  page.tsx                   // (reemplaza) Biblioteca
  not-found.tsx              // (nuevo) 404 retro
  juegos/[id]/page.tsx       // (nuevo) Detalle; generateStaticParams desde GAMES
  juegos/[id]/jugar/page.tsx // (nuevo) Reproductor; generateStaticParams desde GAMES
  auth/page.tsx              // (nuevo) Acceso
  salon/page.tsx             // (nuevo) Salón de la Fama
components/
  session-provider.tsx       // "use client": contexto con user, login, logout, saveScore, scores
  nav.tsx                    // "use client": usa usePathname y la sesión
  footer.tsx
  library.tsx                // "use client": búsqueda + chips + grilla
  game-card.tsx              // "use client": efecto tilt
  leaderboard.tsx            // tabla lateral del Detalle (servidor)
  game-player.tsx            // "use client": HUD, CRT, pausa, modal
  auth-form.tsx              // "use client"
  hall-of-fame.tsx           // "use client": pestañas, podio, tabla, fila "TU MEJOR MARCA"
lib/
  games.ts
  scores.ts
  session.ts
```

---

## Plan de implementación

1. Crear `lib/games.ts` y `lib/scores.ts` con los tipos y los datos de `data.jsx` tipados. Prueba manual: `npx tsc --noEmit` pasa.
2. Crear `lib/session.ts` (lectura/escritura segura de `av_user` y `av_scores` con `try/catch`) y `components/session-provider.tsx`. La lectura de `localStorage` ocurre solo en el cliente tras montar, para evitar desajustes de hidratación.
3. Crear `components/footer.tsx` y `components/nav.tsx` (incluido el panel móvil). Modificar `app/layout.tsx` para envolver con `SessionProvider`, renderizar `Nav`, `<main className="av-main">` y `Footer`. Prueba manual: `npm run dev`, la navegación y el pie se ven en `/`.
4. Reemplazar `app/page.tsx` por la Biblioteca usando `components/library.tsx` y `components/game-card.tsx`. Prueba manual: buscar "caí" muestra solo CAÍDA; chip "VERSUS" muestra solo DUELO PIXEL; buscar "zzz" muestra "NO HAY RESULTADOS".
5. Crear `app/not-found.tsx` con el estilo del vault y un botón de vuelta a `/`.
6. Crear `app/juegos/[id]/page.tsx` con `generateStaticParams`, `notFound()` para ids desconocidos y `components/leaderboard.tsx`. Prueba manual: `/juegos/caida` muestra el detalle; `/juegos/nada` muestra el 404.
7. Crear `app/juegos/[id]/jugar/page.tsx` y `components/game-player.tsx` con HUD, CRT, pausa y simulación de puntuación (sin modal todavía). Prueba manual: la puntuación sube y se congela en PAUSA.
8. Añadir a `game-player.tsx` el modal "FIN DEL JUEGO" con guardar puntuación, jugar de nuevo y volver al vault. Prueba manual: tras guardar, `av_scores` en DevTools contiene la entrada.
9. Crear `app/auth/page.tsx` y `components/auth-form.tsx` con login simulado e invitado. Prueba manual: entrar como "px_kai" muestra "PX_KAI ▾" en `Nav`; pulsarlo cierra sesión.
10. Crear `app/salon/page.tsx` y `components/hall-of-fame.tsx` con pestañas, podio, tabla y fila "TU MEJOR MARCA" leída de `av_scores`.
11. Ajuste final: reemplazar los estilos inline de las plantillas por utilidades Tailwind o clases existentes donde sea directo, y pasar `npm run lint` y `npm run build`.

---

## Criterios de aceptación

- [x] `npm run build` termina sin errores ni advertencias de Cache Components.
- [x] `npm run lint` termina sin errores.
- [x] La consola del navegador no muestra errores ni avisos de hidratación en ninguna de las cinco rutas.
- [x] `/` muestra el hero "ARCADE VAULT", el buscador, 5 chips y 8 tarjetas.
- [x] Escribir "caí" en el buscador deja visible solo la tarjeta CAÍDA.
- [x] Pulsar el chip "SHOOTER" deja visibles solo INVASORES y ROCAS.
- [x] Una búsqueda sin coincidencias muestra "NO HAY RESULTADOS".
- [x] Pulsar una tarjeta o su botón "JUGAR" navega a `/juegos/<id>`.
- [x] `/juegos/caida` muestra título, descripción larga, estadísticas y 10 filas de puntuación.
- [x] `/juegos/no-existe` y `/juegos/no-existe/jugar` muestran la página 404 retro.
- [x] "JUGAR AHORA" navega a `/juegos/<id>/jugar`; "VOLVER AL VAULT" navega a `/`.
- [x] En el Reproductor la puntuación aumenta sola y deja de aumentar al pulsar PAUSA.
- [x] Con pausa activa se ve el overlay "EN PAUSA" y el botón dice "REANUDAR".
- [x] Pulsar FIN abre el modal con la puntuación final.
- [x] "GUARDAR PUNTUACIÓN" añade una entrada `{ game, score, name, at }` a `av_scores` y muestra "▸ PUNTUACIÓN GUARDADA_".
- [x] "JUGAR DE NUEVO" cierra el modal y reinicia puntuación a 0, vidas a 3 y nivel a 01.
- [x] "SALIR" navega a `/juegos/<id>`.
- [x] En `/auth` la pestaña "CREAR CUENTA" muestra el campo de correo y "INICIAR SESIÓN" lo oculta.
- [x] Enviar el formulario con usuario "px_kai" guarda `{"name":"PX_KAI"}` en `av_user`, navega a `/` y `Nav` muestra "PX_KAI ▾".
- [x] Recargar la página mantiene la sesión iniciada.
- [x] Pulsar "PX_KAI ▾" borra `av_user` y `Nav` vuelve a mostrar "Iniciar Sesión".
- [x] En el Reproductor con sesión iniciada, el HUD muestra el nombre del usuario; sin sesión muestra "INVITADO".
- [x] `/salon` muestra 8 pestañas, el podio con 3 jugadores y una tabla de 12 filas; cambiar de pestaña cambia los datos.
- [x] La fila "TU MEJOR MARCA" aparece solo si hay sesión y una puntuación guardada para el juego activo, y muestra la mayor de ellas.
- [x] En `/juegos/caida` el enlace "Biblioteca" de `Nav` está activo; en `/salon` lo está "Salón de la Fama".
- [x] Por debajo del breakpoint móvil de `globals.css` aparece la hamburguesa y abre el panel lateral; pulsar el fondo lo cierra.
- [x] Ninguna pantalla contiene un juego jugable.

---

## Decisiones

- **Sí:** rutas reales de App Router (`/`, `/juegos/[id]`, `/juegos/[id]/jugar`, `/auth`, `/salon`). URLs compartibles y aprovecha el prerenderizado.
- **No:** replicar el router por hash de la plantilla. Desaprovecha Next.js y complica el historial.
- **Sí:** login y puntuaciones simulados en `localStorage` con las claves de la plantilla (`av_user`, `av_scores`). Da una experiencia creíble sin backend.
- **No:** solo visual sin estado, ni estado en memoria. El primero deja la Nav y el Salón sin sentido; el segundo pierde la sesión al recargar.
- **Sí:** simulación del Reproductor igual a la plantilla (marcador con `setInterval`). Permite ver HUD, pausa y modal funcionando sin un juego real.
- **Sí:** reutilizar las clases ya portadas en `app/globals.css` y usar Tailwind solo para sustituir estilos inline. Fidelidad 1:1 con menos riesgo.
- **No:** reescribir todo en utilidades Tailwind. Mucho trabajo y riesgo de diferencias visuales; puede ir en otra spec.
- **Sí:** datos en `lib/` y componentes en `components/`, con componentes cliente solo donde hay interacción.
- **No:** carpetas privadas dentro de `app/`.
- **Sí:** `generateStaticParams` + `notFound()` + `app/not-found.tsx` retro para ids inválidos.
- **No:** redirigir a `/` en silencio. Oculta errores de enlaces.
- **Sí:** "TU MEJOR MARCA" se calcula con las puntuaciones reales guardadas en `av_scores`.
- **No:** la fila inventada de la plantilla. Contradiría lo que el usuario guardó.
- **Sí:** semilla `idSeed(id)` en lugar de `id.length` de la plantilla. Con `id.length`, `caida` y `rocas` (5 letras) mostraban la misma tabla e incumplían "cambiar de pestaña cambia los datos". Decidido durante la implementación.
- **No:** mantener la semilla de la plantilla con una excepción documentada.
- **Sí:** búsqueda, categoría y pestaña del Salón como estado local. Evita Suspense extra por `searchParams`.
- **No:** reflejarlos en la URL por ahora.

---

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Desajuste de hidratación al leer `localStorage` durante el render | Leer la sesión solo en el cliente tras montar; el primer render coincide con el del servidor (sin usuario). |
| `cacheComponents` exige `<Suspense>` para accesos dinámicos y rompe el build | Las páginas no usan `cookies`, `headers` ni `searchParams`; los `params` se cubren con `generateStaticParams`. Revisar `node_modules/next/dist/docs/` antes de escribir las rutas dinámicas. |
| `params` es una `Promise` en esta versión de Next | Usar `PageProps<"/juegos/[id]">` y `await params`, según la documentación local. |
| `localStorage` no disponible o JSON corrupto | Todas las lecturas/escrituras van en `try/catch`; en fallo se trata como sin usuario y lista vacía. |
| `setInterval` sigue vivo al salir del Reproductor | Limpiar el intervalo en el cleanup del efecto, como en la plantilla. |

---

## Lo que **no** está en esta spec

- Juegos jugables.
- Autenticación real, backend u OAuth.
- Sistema de créditos.
- Filtros en la URL.
- Migración de estilos a Tailwind.
- Tests automatizados.

Cada uno, si llega, va en su propia spec.

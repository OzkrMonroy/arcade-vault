# SPEC 02 — Home y biblioteca en `/juegos`

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-28
> **Objetivo:** Mostrar en `/` la nueva pantalla de home de `references/templates/home-about/` y mover la Biblioteca a `/juegos`, con la navegación actualizada.

---

## Por qué existe esta spec

La SPEC 01 dejó la Biblioteca en `/` y varios enlaces usan `/` con el significado de "biblioteca".
Al poner la home en `/`, cada uno de esos enlaces necesita un destino explícito.
Esta spec sustituye a la SPEC 01 en dos puntos: la ruta de la Biblioteca y el destino de los enlaces de vuelta.

---

## Alcance

**Dentro:**

- Biblioteca en `/juegos`, con el mismo contenido y comportamiento que hoy tiene en `/` (hero "ARCADE VAULT", buscador, chips y grilla).
- Pantalla **Home** en `/`, con los siete bloques de `home.jsx` en este orden:
  1. Hero: siluetas flotantes, "EL ARCADE / CLÁSICO ESTÁ / DE VUELTA", dos botones e indicador "DESLIZA".
  2. `// 01` "¿POR QUÉ ARCADE VAULT?": 4 tarjetas con icono.
  3. `// 02` "JUEGOS DISPONIBLES AHORA": los 6 primeros juegos de `GAMES` y el botón "VER TODOS LOS JUEGOS →".
  4. Franja de 3 estadísticas.
  5. `// 03` "ACTIVIDAD EN VIVO": 7 últimas puntuaciones y 5 mejores jugadores, simulados.
  6. `// 04` "PRECIOS": tarjeta del plan único y 3 preguntas frecuentes.
  7. Cierre "¿LISTO PARA JUGAR?" con el botón "INSERTAR MONEDA →".
- Aparición de las secciones al hacer scroll (`.reveal`).
- `Nav` (barra y panel móvil): nuevo enlace "Inicio" a `/`; "Biblioteca" pasa a `/juegos`; el logo sigue en `/`.
- Enlace activo: "Inicio" solo en `/`; "Biblioteca" en `/juegos` y `/juegos/*`.
- Enlaces que pasan de `/` a `/juegos`:
  - "VOLVER AL VAULT" en Detalle.
  - "VOLVER AL VAULT" en el modal de fin del Reproductor.
  - "VOLVER A LA BIBLIOTECA" en el Salón de la Fama.
  - Redirección tras enviar el formulario de Acceso.
  - Redirección tras "JUGAR COMO INVITADO".
- El botón "VOLVER AL VAULT" del 404 sigue llevando a `/`.

**Fuera de alcance (para futuras specs):**

- La página "Acerca de" (`about.jsx`), su formulario de contacto y su enlace en `Nav`.
- El gamepad y las variantes de tema que también trae el `styles.css` de la referencia.
- Abrir `/auth` directamente en la pestaña "CREAR CUENTA".
- Actividad y ranking reales, o derivados de `av_scores`.
- Adaptar la home según haya sesión iniciada o no.
- Tests automatizados.

---

## Modelo de datos

No cambian `lib/games.ts`, `lib/scores.ts` ni `lib/session.ts`. No hay claves nuevas de `localStorage`.
Se añade un archivo con los datos simulados de la home:

```ts
// lib/activity.ts
import type { GameColor } from "@/lib/games";

export type RecentScore = {
  player: string;   // "NEONFOX"
  game: string;     // texto visible: "Caída"
  score: number;    // 184220
  ago: string;      // "hace 2 min"
  color: GameColor; // color neón del nombre
};

export type TopPlayer = { rank: number; player: string; score: number };

export const RECENT_SCORES: RecentScore[]; // las 7 filas de home.jsx, sin cambios
export const TOP_TODAY: TopPlayer[];       // las 5 filas de home.jsx, sin cambios
```

Convenciones:

- El número de la estadística "JUEGOS" es `GAMES.length`, no el "12+" de la referencia.
- Las otras dos estadísticas ("MILES" y "GLOBAL") y el resto de textos se copian literalmente.
- Las puntuaciones se formatean con `toLocaleString("es-ES")`.

---

## Estructura de archivos

```
app/
  page.tsx                    // (reemplaza) Home
  globals.css                 // (modifica) añade los estilos de la home en @layer components
  juegos/page.tsx             // (nuevo) Biblioteca, con el contenido actual de app/page.tsx
  juegos/[id]/page.tsx        // (modifica) destino de "VOLVER AL VAULT"
components/
  nav.tsx                     // (modifica) enlace "Inicio", rutas y sección activa
  game-player.tsx             // (modifica) destino de "VOLVER AL VAULT"
  hall-of-fame.tsx            // (modifica) destino de "VOLVER A LA BIBLIOTECA"
  auth-form.tsx               // (modifica) dos redirecciones
  reveal.tsx                  // (nuevo) "use client": IntersectionObserver
  home/silhouettes.tsx        // (nuevo) 8 siluetas SVG del hero
  home/feature-icon.tsx       // (nuevo) 4 iconos SVG
  home/mini-card.tsx          // (nuevo) tarjeta compacta de juego
  home/activity.tsx           // (nuevo) últimas puntuaciones y top de hoy
  home/pricing.tsx            // (nuevo) plan único y preguntas frecuentes
lib/
  activity.ts                 // (nuevo)
```

Todos los componentes de `components/home/` son de servidor. `reveal.tsx` es el único componente cliente nuevo.

Destinos de los enlaces de la home:

| Elemento | Destino |
| --- | --- |
| "EXPLORAR JUEGOS", "VER TODOS LOS JUEGOS →", "INSERTAR MONEDA →" | `/juegos` |
| "CREAR CUENTA", "EMPEZAR GRATIS →" | `/auth` |
| Tarjeta compacta de juego | `/juegos/<id>` |
| "VER SALÓN →" | `/salon` |

---

## Plan de implementación

Antes de escribir código, consultar la documentación local de Next (`node_modules/next/dist/docs/`) y cargar `/frontend-design`, como pide `CLAUDE.md`.

1. Crear `app/juegos/page.tsx` con el contenido actual de `app/page.tsx`. Prueba manual: `/juegos` muestra la Biblioteca y `/` sigue igual.
2. Cambiar a `/juegos` los cinco destinos listados en el alcance (Detalle, Reproductor, Salón y los dos de Acceso). Prueba manual: entrar como invitado termina en `/juegos`.
3. Actualizar `components/nav.tsx`: sección `"inicio"`, enlace "Inicio", "Biblioteca" a `/juegos` y la nueva regla de enlace activo, en barra y panel móvil. Prueba manual: en `/juegos/caida` está activo "Biblioteca" y en `/` "Inicio".
4. Añadir a `app/globals.css` los estilos de la home (hero, secciones, tarjetas, estadísticas, cierre, `.reveal`, actividad y precios) y sus `@keyframes` (`bounce`, `float`, `tickin`), dentro de `@layer components`. No copiar los de About, gamepad ni variantes de tema. Prueba manual: las pantallas existentes no cambian.
5. Crear `components/home/silhouettes.tsx` y reemplazar `app/page.tsx` por la home con el hero y el cierre. Prueba manual: `/` muestra el titular y los botones navegan.
6. Crear `components/home/feature-icon.tsx` y `components/home/mini-card.tsx`. Añadir los bloques `// 01`, `// 02` y las estadísticas. Prueba manual: pulsar una tarjeta compacta abre su detalle.
7. Crear `lib/activity.ts` y `components/home/activity.tsx`. Añadir el bloque `// 03`. Prueba manual: se ven 7 puntuaciones y 5 jugadores.
8. Crear `components/home/pricing.tsx`. Añadir el bloque `// 04`. Prueba manual: "EMPEZAR GRATIS →" lleva a `/auth`.
9. Crear `components/reveal.tsx` y envolver con él las secciones posteriores al hero. Prueba manual: cada sección aparece al entrar en pantalla.

---

## Criterios de aceptación

**Rutas y enlaces**

- [x] `/` muestra el titular "EL ARCADE CLÁSICO ESTÁ DE VUELTA" y no muestra el buscador de juegos.
- [x] `/juegos` muestra el hero "ARCADE VAULT", el buscador, 5 chips y 8 tarjetas.
- [x] En `/juegos`, buscar "caí" deja solo CAÍDA y el chip "SHOOTER" deja solo INVASORES y ROCAS.
- [x] "VOLVER AL VAULT" en `/juegos/caida` y en el modal de fin del Reproductor lleva a `/juegos`.
- [x] "VOLVER A LA BIBLIOTECA" en `/salon` lleva a `/juegos`.
- [x] Enviar el formulario de `/auth` lleva a `/juegos`; "JUGAR COMO INVITADO" también.
- [x] El botón del 404 lleva a `/`.

**Navegación**

- [x] La barra y el panel móvil muestran "Inicio", "Biblioteca" y "Salón de la Fama", en ese orden.
- [x] "Acerca de" no aparece en ninguna parte y `/about` muestra el 404.
- [x] En `/` solo está activo "Inicio".
- [x] En `/juegos`, `/juegos/caida` y `/juegos/caida/jugar` solo está activo "Biblioteca".
- [x] Pulsar el logo lleva a `/`.
- [x] Pulsar un enlace del panel móvil navega y cierra el panel.

**Home**

- [x] Se ven los siete bloques en el orden definido en el alcance.
- [x] El bloque `// 02` muestra 6 tarjetas y cada una navega a `/juegos/<id>`.
- [x] La primera estadística muestra "8", igual a `GAMES.length`.
- [x] El bloque `// 03` muestra 7 puntuaciones y 5 jugadores; "VER SALÓN →" lleva a `/salon`.
- [x] "EXPLORAR JUEGOS", "VER TODOS LOS JUEGOS →" e "INSERTAR MONEDA →" llevan a `/juegos`.
- [x] "CREAR CUENTA" y "EMPEZAR GRATIS →" llevan a `/auth`.
- [x] Las secciones posteriores al hero aparecen al hacer scroll.
- [x] Con `prefers-reduced-motion: reduce` o sin JavaScript, todas las secciones son visibles sin hacer scroll.
- [x] A 375 px de ancho la home no tiene scroll horizontal.

**Calidad**

- [x] `npm run lint` termina sin errores.
- [x] `npm run build` termina sin errores ni advertencias de Cache Components.
- [x] La consola no muestra errores ni avisos de hidratación en `/` ni en `/juegos`.

---

## Decisiones

**Confirmadas por el usuario**

- **Sí:** los enlaces de vuelta y las redirecciones de Acceso van a `/juegos`. Quien juega o entra quiere seguir en la biblioteca, como hasta ahora.
- **No:** llevar a la home tras iniciar sesión. Añade un paso antes de jugar.
- **Sí:** el 404 lleva a `/`. Es un punto de partida neutro para rutas desconocidas.
- **Sí:** omitir "Acerca de" en `Nav`. Llegará con la spec de esa página.
- **No:** mostrarlo deshabilitado. Ocupa sitio sin ofrecer nada.
- **Sí:** actividad y top simulados en `lib/activity.ts`, con el conteo de juegos real. Mantiene el criterio de la SPEC 01 sin contradecir la biblioteca.
- **No:** copiar "12+ JUEGOS" ni derivar la actividad de `av_scores`. Lo primero es falso; lo segundo exige estados vacíos y más código cliente.
- **Sí:** "CREAR CUENTA" y "EMPEZAR GRATIS" van a `/auth` sin parámetros, como en la referencia. El usuario cambia de pestaña a mano.
- **No:** `/auth?tab=crear`. Obligaría a leer `searchParams` y a tocar la pantalla de Acceso.

**Técnicas, a validar al revisar esta spec**

- **Sí:** `<Link>` en lugar de los `<button>` y `<div onClick>` de la referencia. Funciona con teclado, precarga y "abrir en pestaña nueva".
- **Sí:** `Reveal` guarda la visibilidad en estado de React. Manipular `classList`, como la referencia, puede perder la clase al volver a renderizar.
- **Sí:** mantener visibles las secciones con movimiento reducido o sin JavaScript. La referencia no lo cubre y dejaría la página casi vacía.
- **No:** copiar los `transitionDelay` de las tarjetas. En la referencia no escalonan la aparición, solo retrasan el hover.
- **No:** copiar las barras `.tp-bar` / `.tp-fill` del top. No tienen estilos visibles en la referencia.
- **No:** redirección de `/` a `/juegos`. `/` es ahora una página propia.

---

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Un enlace olvidado sigue tratando `/` como biblioteca | Al terminar, buscar `"/"` en `app/` y `components/`: solo deben quedar el logo, "Inicio" (barra y panel), la regla de sección activa, el 404 y `LayoutProps<"/">`. |
| Los estilos nuevos alteran pantallas existentes | Las clases nuevas no existen hoy en `globals.css`, salvo modificadores (`cyan`, `top1`…) que van siempre junto a su clase base. |
| `.reveal` oculta contenido si el observador no se ejecuta | Reglas CSS para `prefers-reduced-motion: reduce` y `scripting: none` que fuerzan la visibilidad. |
| El sello "FREE PLAY" y las siluetas sobresalen en móvil | Comprobar a 375 px y ajustar su posición si provocan scroll horizontal. |

---

## Lo que **no** está en esta spec

- Página "Acerca de" y su enlace.
- Gamepad y variantes de tema.
- Apertura directa de la pestaña "CREAR CUENTA".
- Actividad o ranking reales.
- Home distinta para usuarios con sesión.
- Tests automatizados.

Cada uno, si llega, va en su propia spec.

# SPEC 03 — Página "Acerca de" y correo de contacto

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-28
> **Objetivo:** Mostrar en `/acerca-de` la pantalla de `references/templates/home-about/about.jsx` y hacer que su formulario de contacto envíe un correo real al equipo con Resend.

---

## Por qué existe esta spec

La SPEC 02 dejó fuera la página "Acerca de" y su enlace en `Nav`.
En la referencia, el formulario solo simula el envío: muestra el éxito sin contactar con ningún servidor.
Esta es la primera función del proyecto con código de servidor y con un secreto (`RESEND_API_KEY`).
Por eso fija también cómo se guardan las variables de entorno.

---

## Alcance

**Dentro:**

- Pantalla **Acerca de** en `/acerca-de`, con los tres bloques de `about.jsx` en este orden y con sus textos literales:
  1. Presentación: "▸ ACERCA DE", "ACERCA DE ARCADE VAULT", la misión y 3 tarjetas destacadas con icono.
  2. Separador decorativo con 24 píxeles parpadeantes.
  3. Contacto: "CONTÁCTANOS", 3 avisos con led y el formulario.
- Aparición al hacer scroll del separador y del bloque de contacto, con el `Reveal` existente.
- Formulario con NOMBRE, CORREO ELECTRÓNICO y MENSAJE:
  - Si algún campo está vacío o solo tiene espacios, el formulario tiembla (`.shake`, 400 ms) y no se envía nada.
  - Durante el envío, el botón queda deshabilitado y dice "ENVIANDO…".
  - Si el envío funciona, aparece la terminal "VAULT-OS // TERMINAL" con el nombre en mayúsculas.
  - "ENVIAR OTRO MENSAJE" vuelve al formulario vacío.
  - Si el envío falla, se conserva lo escrito y aparece un mensaje de error rojo sobre el botón.
- Un correo en texto plano al equipo por cada envío, con "responder a" apuntando al visitante.
- `Nav` (barra y panel móvil): enlace "Acerca de" a `/acerca-de`, después de "Salón de la Fama". Activo solo en esa ruta.
- `Nav` en una sola línea con cuatro enlaces: barra compacta entre 1181 y 1340 px, y menú hamburguesa hasta 1180 px (antes, hasta 840 px).
- Variables de entorno documentadas en `.env.template`, y `.gitignore` que ignora todos los `.env*` menos esa plantilla.

**Fuera de alcance (para futuras specs):**

- Protección contra abuso: honeypot, longitudes máximas, límite por IP o captcha.
- Correo de confirmación al visitante.
- Correo en HTML o con React Email.
- Dominio propio verificado en Resend.
- Guardar los mensajes en una base de datos.
- Rellenar el formulario con los datos de la sesión simulada.
- Redirección desde `/about`.
- El gamepad y las variantes de tema del `styles.css` de la referencia.
- Tests automatizados.

---

## Modelo de datos

No se guarda nada: ni base de datos ni claves nuevas de `localStorage`.

```ts
// app/acerca-de/actions.ts ("use server")
export type ContactMessage = { name: string; email: string; msg: string };
export type ContactResult = { ok: true } | { ok: false };

export async function sendContactMessage(message: ContactMessage): Promise<ContactResult>;
```

Variables de entorno, todas de servidor (sin prefijo `NEXT_PUBLIC_`):

| Variable | Contenido | Valor en `.env.template` |
| --- | --- | --- |
| `RESEND_API_KEY` | Clave de la API de Resend | vacío |
| `CONTACT_FROM_EMAIL` | Remitente | `Arcade Vault <onboarding@resend.dev>` |
| `CONTACT_TO_EMAIL` | Destinatario: el correo de la cuenta de Resend | vacío |

Correo enviado:

| Campo | Valor |
| --- | --- |
| `from` | `CONTACT_FROM_EMAIL` |
| `to` | `CONTACT_TO_EMAIL` |
| `replyTo` | correo del visitante |
| `subject` | `Nuevo mensaje de contacto · Arcade Vault` |
| `text` | nombre, correo y mensaje, cada uno con su etiqueta |

Convenciones:

- La acción recorta los tres valores con `trim()` y devuelve `{ ok: false }` si alguno no es texto o queda vacío.
- También devuelve `{ ok: false }` si falta una variable de entorno, si Resend responde con `error` o si la llamada lanza una excepción.
- El motivo del fallo se registra con `console.error` en el servidor. El registro no incluye la clave ni el contenido del mensaje.
- El navegador nunca recibe el detalle del error. Muestra siempre: "NO SE PUDO ENVIAR EL MENSAJE. INTÉNTALO DE NUEVO."

---

## Estructura de archivos

```
app/
  globals.css                   // (modifica) estilos de About en @layer components y cortes de Nav
  acerca-de/page.tsx            // (nuevo) página de servidor, con su metadata
  acerca-de/actions.ts          // (nuevo) "use server": sendContactMessage
components/
  nav.tsx                       // (modifica) enlace y sección activa "acerca"
  about/highlight-icon.tsx      // (nuevo) 3 iconos SVG
  about/contact-form.tsx        // (nuevo) "use client": formulario, terminal y error
.env.template                   // (modifica) hoy está vacío
.gitignore                      // (modifica) ".env*" y "!.env.template"
package.json                    // (modifica) dependencia "resend"
package-lock.json               // (modifica)
```

`contact-form.tsx` es el único componente cliente nuevo. `components/reveal.tsx` se reutiliza sin cambios.

---

## Plan de implementación

Antes de escribir código, leer `forms.md`, `data-security.md` y `environment-variables.md` en `node_modules/next/dist/docs/app/guides/`, y cargar `/frontend-design`, como pide `CLAUDE.md`.

1. Cambiar `.gitignore` para usar `.env*` y `!.env.template`, y rellenar `.env.template` con las tres variables. Prueba manual: `git check-ignore .env .env.local` lista ambos y `git check-ignore .env.template` no devuelve nada.
2. Añadir a `app/globals.css`, dentro de `@layer components`, los estilos de la sección "ABOUT PAGE" de la referencia, desde `.about` hasta `.term-body .caret`. Incluye los `@keyframes` `pxblink` y `shake`; `blink` ya existe. Prueba manual: las pantallas existentes no cambian.
3. Crear `components/about/highlight-icon.tsx` y `app/acerca-de/page.tsx` con la presentación y el separador. Prueba manual: `/acerca-de` muestra el título, la misión y 3 tarjetas.
4. Añadir a `components/nav.tsx` la sección `"acerca"` y el enlace, en barra y panel móvil. Prueba manual: en `/acerca-de` solo está activo "Acerca de".
5. Instalar `resend` y crear `app/acerca-de/actions.ts`. El cliente de Resend se crea dentro de la función, no al cargar el módulo. Prueba manual: `npm run build` pasa sin variables de entorno definidas.
6. Crear `components/about/contact-form.tsx` conectado a la acción, con los estados vacío, enviando, éxito y error, y añadir el bloque de contacto a la página. Prueba manual: con `.env` relleno, enviar el formulario entrega el correo.

Antes del paso 6, el usuario crea la clave en Resend y rellena su `.env`.

---

## Criterios de aceptación

**Página y navegación**

- [x] `/acerca-de` muestra los tres bloques en el orden definido en el alcance.
- [x] Los textos coinciden literalmente con los de `about.jsx`.
- [x] La barra y el panel móvil muestran "Inicio", "Biblioteca", "Salón de la Fama" y "Acerca de", en ese orden.
- [x] En `/acerca-de` solo está activo "Acerca de"; en `/`, `/juegos` y `/salon` no lo está.
- [x] Por encima de 1180 px la barra se ve en una sola línea y sin cortes; hasta 1180 px aparece el menú hamburguesa.
- [x] Pulsar "Acerca de" en el panel móvil navega y cierra el panel.
- [x] El separador y el bloque de contacto aparecen al hacer scroll.
- [x] Con `prefers-reduced-motion: reduce`, ambos son visibles sin hacer scroll.
- [x] A 375 px de ancho la página no tiene scroll horizontal.

**Formulario**

- [x] Enviar con un campo vacío o solo con espacios hace temblar el formulario y no genera ninguna petición.
- [x] Un correo sin formato válido, como "abc", muestra el aviso nativo del navegador y no genera ninguna petición.
- [x] Durante el envío, el botón está deshabilitado y dice "ENVIANDO…".
- [x] Un envío correcto con el nombre "px_kai" muestra la terminal con "GRACIAS, PX_KAI.".
- [x] "ENVIAR OTRO MENSAJE" muestra el formulario con los tres campos vacíos.
- [x] Con una `RESEND_API_KEY` inválida aparece el mensaje de error, se conservan los tres campos y no aparece la terminal.
- [x] Reintentar con éxito después de un error muestra la terminal.

**Correo**

- [x] El correo llega a `CONTACT_TO_EMAIL` con el nombre, el correo y el mensaje del visitante.
- [x] Al pulsar "Responder" en el cliente de correo, el destinatario es el correo del visitante.
- [x] Un mensaje que contiene `<b>hola</b>` llega con las etiquetas como texto visible.
- [x] Sin `CONTACT_TO_EMAIL`, el formulario muestra el error y el servidor registra qué variable falta.

**Secretos y calidad**

- [x] `git check-ignore .env .env.local` lista ambos archivos y `.env.template` se puede añadir a git.
- [x] Tras `npm run build`, buscar `RESEND_API_KEY` y el valor de la clave en `.next/static` no da resultados.
- [x] `npm run lint` termina sin errores.
- [x] `npm run build` termina sin errores ni advertencias de Cache Components.
- [x] La consola no muestra errores ni avisos de hidratación en `/acerca-de`.

---

## Decisiones

**Confirmadas por el usuario**

- **Sí:** Resend para el envío de correos.
- **Sí:** ruta `/acerca-de`. Coherente con `/juegos`, `/salon` y el texto del enlace.
- **No:** `/about`. Sigue mostrando el 404.
- **Sí:** remitente `onboarding@resend.dev`. No exige dominio, y cambiarlo después solo toca variables de entorno.
- **No:** dominio propio por ahora.
- **Sí:** botón "ENVIANDO…" y mensaje de error sobre el botón. La referencia no cubre estos estados, y así el usuario reintenta sin perder el texto.
- **No:** terminal de error en rojo. Obliga a un paso más para volver al formulario.
- **No:** protección contra abuso. El usuario prefiere solo la validación de campos vacíos del template; el riesgo queda anotado abajo.
- **Sí:** un único correo, al equipo.
- **No:** confirmación al visitante. Resend la rechazaría con `onboarding@resend.dev`.
- **Sí:** texto plano. Evita dependencias y la inyección de HTML del visitante.
- **Sí:** `.gitignore` con `.env*` y `!.env.template`. Sustituye al cambio sin confirmar que solo ignoraba `.env` y dejaba expuesto `.env.local`.
- **Sí:** compactar `Nav` entre 1181 y 1340 px y mostrar la hamburguesa hasta 1180 px. Decidido durante la implementación: con el cuarto enlace la barra necesita 1305 px, o 1151 px compactada, y se partía a 1280 px.
- **No:** solo adelantar la hamburguesa. Muchos portátiles verían el menú móvil.

**Técnicas, a validar al revisar esta spec**

- **Sí:** Server Action para el envío. Mantiene la clave en el servidor sin crear un endpoint propio.
- **No:** Route Handler en `/api/contact`. Solo haría falta si otro cliente usara el formulario.
- **Sí:** campos controlados y `useTransition`, con la acción llamada desde `onSubmit`. Conserva los datos tras un error y permite volver al formulario vacío.
- **No:** `useActionState`. No ofrece un reinicio directo para "ENVIAR OTRO MENSAJE".
- **Sí:** repetir en el servidor la validación de campos vacíos. Una Server Action se puede llamar sin pasar por el formulario.
- **No:** Zod. Son tres textos obligatorios.
- **Sí:** asunto fijo. No introduce texto del visitante en las cabeceras.
- **Sí:** añadir `id`, `htmlFor`, `autoComplete` y `role="alert"` en el error. No altera el aspecto y sigue el patrón de `auth-form.tsx`.
- **No:** copiar los `transitionDelay` de las tarjetas. Como en la SPEC 02, solo retrasan el hover.

---

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Un bot agota la cuota de Resend, porque no hay protección contra abuso | Riesgo aceptado para esta versión. Revisarlo antes de publicar el sitio; el honeypot y los límites irían en otra spec. |
| `onboarding@resend.dev` es solo para pruebas y rechaza otros destinatarios con un 403 | `CONTACT_TO_EMAIL` debe ser el correo de la cuenta de Resend. Antes de producción, verificar un dominio y cambiar `CONTACT_FROM_EMAIL`. |
| La clave de Resend acaba en git o en el navegador | `.gitignore` cubre `.env*`, la variable no lleva `NEXT_PUBLIC_` y solo se lee en `actions.ts`. |
| Falta una variable en el despliegue y rompe el build | El cliente se crea dentro de la función; el fallo se limita al envío y queda registrado. |
| Resend acepta el correo, pero no se entrega | La terminal solo confirma que Resend lo aceptó. El estado de entrega se consulta en el panel de Resend. |

---

## Lo que **no** está en esta spec

- Protección contra abuso.
- Confirmación al visitante.
- Correo en HTML.
- Dominio propio.
- Guardado de mensajes.
- Formulario relleno desde la sesión.
- Redirección desde `/about`.
- Gamepad y variantes de tema.
- Tests automatizados.

Cada uno, si llega, va en su propia spec.

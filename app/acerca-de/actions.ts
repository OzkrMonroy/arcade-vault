"use server";

import { Resend } from "resend";

export type ContactMessage = { name: string; email: string; msg: string };
export type ContactResult = { ok: true } | { ok: false };

const ENV_KEYS = ["RESEND_API_KEY", "CONTACT_FROM_EMAIL", "CONTACT_TO_EMAIL"] as const;

const clean = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** Envía el mensaje al equipo. El motivo de un fallo solo se registra en el servidor. */
export async function sendContactMessage(message: ContactMessage): Promise<ContactResult> {
  // Una Server Action se puede llamar sin pasar por el formulario: no confiamos en el tipo.
  const name = clean(message?.name);
  const email = clean(message?.email);
  const msg = clean(message?.msg);
  if (!name || !email || !msg) return { ok: false };

  const missing = ENV_KEYS.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`[contacto] Faltan variables de entorno: ${missing.join(", ")}`);
    return { ok: false };
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL!,
      to: process.env.CONTACT_TO_EMAIL!,
      replyTo: email,
      subject: "Nuevo mensaje de contacto · Arcade Vault",
      text: `Nombre: ${name}\nCorreo: ${email}\n\nMensaje:\n${msg}`,
    });
    if (error) {
      console.error(`[contacto] Resend rechazó el correo: ${error.name} (${error.statusCode}): ${error.message}`);
      return { ok: false };
    }
    return { ok: true };
  } catch (error) {
    // Solo el tipo: el mensaje de una cabecera inválida puede incluir la clave.
    console.error(`[contacto] Error inesperado al enviar: ${error instanceof Error ? error.name : "desconocido"}`);
    return { ok: false };
  }
}

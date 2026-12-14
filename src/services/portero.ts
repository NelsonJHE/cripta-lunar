import type { EscritoNube, SitioNube } from '../types/library';

/** URL de la aplicación web de Apps Script (ver apps-script/README). */
export const PORTERO_URL: string = import.meta.env.VITE_PORTERO_URL || '';

export type Credencial = { idToken: string } | { llave: string };

const MENSAJES: Record<string, string> = {
  sin_acceso: 'Ese correo o esa llave no tiene acceso a la biblioteca.',
  sin_carpeta: 'El portero no encuentra la carpeta «Cripta Lunar». Avisa a Nelson.',
};

/** Pregunta al portero; devuelve solo lo que ese invitado puede leer. */
export async function consultarPortero(cred: Credencial): Promise<{ escritos: EscritoNube[]; sitio: SitioNube }> {
  if (!PORTERO_URL) throw new Error('Falta VITE_PORTERO_URL (ver README).');
  // text/plain evita la petición de comprobación previa (preflight) que Apps Script no responde.
  const r = await fetch(PORTERO_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(cred) });
  const j = await r.json().catch(() => null);
  if (!j) throw new Error('El portero no respondió. Inténtalo de nuevo en unos segundos.');
  if (!j.ok) throw new Error(MENSAJES[j.error] ?? 'El portero tuvo un problema. Inténtalo de nuevo.');
  const escritos = (j.escritos as EscritoNube[]).sort((a, b) => String(b.dateISO).localeCompare(String(a.dateISO)));
  return { escritos, sitio: { ...j.sitio, invitado: j.invitado } };
}

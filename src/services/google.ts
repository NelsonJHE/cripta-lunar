/**
 * Acceso con Google (Google Identity Services), sin Firebase.
 *  - Dueño: token de acceso a SU Drive, con el permiso mínimo `drive.file`
 *    (la app solo ve los archivos que ella misma crea).
 *  - Invitado: «Sign in with Google» solo con identidad (correo); ese token
 *    se verifica en el portero (Apps Script), nunca da acceso a ningún Drive.
 */
export const CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
export const CORREO_DUENO: string = (import.meta.env.VITE_CORREO_DUENO || '').toLowerCase();
const SCOPE = 'openid email profile https://www.googleapis.com/auth/drive.file';

let cargando: Promise<void> | null = null;
export function cargarGoogle(): Promise<void> {
  if (window.google?.accounts) return Promise.resolve();
  cargando ??= new Promise<void>((ok, fallo) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => ok();
    s.onerror = () => { cargando = null; fallo(new Error('No se pudo cargar Google. Revisa tu conexión.')); };
    document.head.appendChild(s);
  });
  return cargando;
}

// El permiso dura ~1 h y se recuerda solo en esta pestaña, para no volver a pedirlo al recargar.
const K_TOKEN = 'cripta_lunar_token';
type Token = { valor: string; expira: number };
let token: Token | null = (() => {
  try { return JSON.parse(sessionStorage.getItem(K_TOKEN) || 'null') as Token | null; } catch { return null; }
})();
export const olvidarToken = () => { token = null; try { sessionStorage.removeItem(K_TOKEN); } catch { /* sin almacenamiento */ } };
export const hayToken = () => !!token && token.expira > Date.now() + 60_000;

/** Token de Drive del dueño (se reutiliza ~1 h; si caducó, abre la ventana de Google). */
export async function pedirToken(): Promise<string> {
  if (token && token.expira > Date.now() + 60_000) return token.valor;
  if (!CLIENT_ID) throw new Error('Falta VITE_GOOGLE_CLIENT_ID (ver README).');
  if (!window.google?.accounts) await cargarGoogle();
  return new Promise<string>((ok, fallo) => {
    window.google!.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPE,
      callback: (r) => {
        if (r.error || !r.access_token) return fallo(new Error(r.error_description || 'Google no entregó el permiso.'));
        token = { valor: r.access_token, expira: Date.now() + (r.expires_in ?? 3600) * 1000 };
        try { sessionStorage.setItem(K_TOKEN, JSON.stringify(token)); } catch { /* sin almacenamiento */ }
        ok(r.access_token);
      },
      error_callback: (e) => fallo(new Error(
        e.type === 'popup_closed' ? 'Cerraste la ventana de Google antes de terminar.'
        : e.type === 'popup_failed_to_open' ? 'El navegador bloqueó la ventana de Google; permite las ventanas emergentes.'
        : 'No se pudo conectar con Google.')),
    }).requestAccessToken({ prompt: '' });
  });
}

/** Correo verificado de la cuenta que dio el token. */
export async function correoDe(t: string): Promise<string> {
  const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${t}` } });
  if (!r.ok) throw new Error('No se pudo leer tu cuenta de Google.');
  const j = await r.json();
  return j.email_verified ? String(j.email).toLowerCase() : '';
}

/** Botón «Sign in with Google» (solo identidad) para invitados. */
export async function montarBotonGoogle(el: HTMLElement, alCredencial: (idToken: string) => void) {
  await cargarGoogle();
  const id = window.google!.accounts.id;
  id.initialize({ client_id: CLIENT_ID, callback: (r) => alCredencial(r.credential) });
  id.renderButton(el, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', locale: 'es' });
}
export const olvidarIdentidad = () => window.google?.accounts.id.disableAutoSelect();

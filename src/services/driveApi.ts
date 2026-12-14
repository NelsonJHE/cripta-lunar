/** Cliente mínimo de la API REST de Drive v3 (sin SDK). */
const API = 'https://www.googleapis.com/drive/v3';
const SUBIDA = 'https://www.googleapis.com/upload/drive/v3';
export const CARPETA = 'application/vnd.google-apps.folder';

export class DriveError extends Error {
  constructor(mensaje: string, public estado: number) { super(mensaje); }
}
export interface DriveFile { id: string; name: string; appProperties?: Record<string, string> }

async function pedir(token: string, url: string, init: RequestInit = {}) {
  const r = await fetch(url, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init.headers as object) } });
  if (!r.ok) {
    const detalle = (await r.text().catch(() => '')).slice(0, 160);
    throw new DriveError(r.status === 401 ? 'La sesión de Google caducó. Inténtalo de nuevo.' : `Drive respondió ${r.status}. ${detalle}`, r.status);
  }
  return r;
}
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

export async function listar(token: string, padre: string, extra = ''): Promise<DriveFile[]> {
  const todos: DriveFile[] = [];
  let pagina = '';
  do {
    const p = new URLSearchParams({
      q: `'${padre}' in parents and trashed=false${extra}`,
      fields: 'nextPageToken,files(id,name,appProperties)',
      pageSize: '1000',
      ...(pagina ? { pageToken: pagina } : {}),
    });
    const j = await (await pedir(token, `${API}/files?${p}`)).json();
    todos.push(...j.files);
    pagina = j.nextPageToken || '';
  } while (pagina);
  return todos;
}

export async function buscarCarpeta(token: string, nombre: string, padre?: string): Promise<DriveFile | null> {
  const q = `name='${esc(nombre)}' and mimeType='${CARPETA}' and trashed=false${padre ? ` and '${padre}' in parents` : ''}`;
  const j = await (await pedir(token, `${API}/files?${new URLSearchParams({ q, fields: 'files(id,name)', pageSize: '1' })}`)).json();
  return j.files[0] ?? null;
}

export async function crearCarpeta(token: string, nombre: string, padre?: string): Promise<DriveFile> {
  const r = await pedir(token, `${API}/files?fields=id,name`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: nombre, mimeType: CARPETA, ...(padre ? { parents: [padre] } : {}) }),
  });
  return r.json();
}

/** Crea el archivo, o lo reemplaza si se da `id`. */
export async function subir(token: string, a: {
  id?: string; nombre: string; mime: string; contenido: string; padre?: string; appProperties?: Record<string, string>;
}): Promise<DriveFile> {
  const limite = 'cl' + Math.random().toString(36).slice(2);
  const meta = { name: a.nombre, ...(a.id || !a.padre ? {} : { parents: [a.padre] }), ...(a.appProperties ? { appProperties: a.appProperties } : {}) };
  const cuerpo = `--${limite}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n`
    + `--${limite}\r\nContent-Type: ${a.mime}; charset=UTF-8\r\n\r\n${a.contenido}\r\n--${limite}--`;
  const url = `${SUBIDA}/files${a.id ? `/${a.id}` : ''}?uploadType=multipart&fields=id,name,appProperties`;
  const r = await pedir(token, url, {
    method: a.id ? 'PATCH' : 'POST', headers: { 'Content-Type': `multipart/related; boundary=${limite}` }, body: cuerpo,
  });
  return r.json();
}

export async function leerTexto(token: string, id: string): Promise<string> {
  return (await pedir(token, `${API}/files/${id}?alt=media`)).text();
}

export async function aPapelera(token: string, id: string): Promise<void> {
  await pedir(token, `${API}/files/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trashed: true }) });
}

export async function enParalelo<T>(tareas: Array<() => Promise<T>>, limite = 4): Promise<T[]> {
  const out: T[] = [];
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(limite, tareas.length) }, async () => {
    while (i < tareas.length) { const k = i++; out[k] = await tareas[k](); }
  }));
  return out;
}

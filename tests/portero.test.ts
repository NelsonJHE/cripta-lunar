import { describe, it, expect, vi } from 'vitest';
import vm from 'node:vm';
import fs from 'node:fs';

const CODIGO = fs.readFileSync('apps-script/Code.gs', 'utf8');
const INVITADOS = { invitados: [
  { id: 'llave-ana', name: 'Ana', gmail: 'Ana.Perez@Gmail.com', sex: 'Femenino' },
  { id: 'llave-luis', name: 'Luis', gmail: '', sex: 'Masculino' },
  { id: 'llave-baja', name: 'Baja', gmail: 'baja@gmail.com', sex: 'Masculino', activo: false },
] };
const PUBLICADO = { sitio: { colecciones: [{ id: 'poemas' }], emociones: [] }, escritos: [{ id: 'w1', title: 'Hola', manuscrito: null }] };

function portero(o: { invitados?: any; publicado?: any; token?: any; sinCarpeta?: boolean; carpetaId?: string } = {}) {
  const archivos: Record<string, unknown> = { 'invitados.json': o.invitados ?? INVITADOS };
  if (o.publicado !== null) archivos['publicado.json'] = o.publicado ?? PUBLICADO;
  const dormir = vi.fn();
  const carpeta = { getFilesByName: (n: string) => ({ hasNext: () => n in archivos, next: () => ({ getBlob: () => ({ getDataAsString: () => JSON.stringify(archivos[n]) }) }) }) };
  const ctx: any = {
    Utilities: { sleep: dormir },
    UrlFetchApp: { fetch: () => ({ getResponseCode: () => (o.token ? 200 : 400), getContentText: () => JSON.stringify(o.token ?? {}) }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t: string) => ({ setMimeType: () => ({ texto: t }) }) },
    DriveApp: {
      getFoldersByName: () => ({ hasNext: () => !o.sinCarpeta, next: () => carpeta }),
      getFolderById: (id: string) => { if (id !== o.carpetaId) throw new Error('no existe'); return carpeta; },
    },
  };
  vm.createContext(ctx);
  vm.runInContext(CODIGO.replace('PEGA_AQUI_TU_CLIENT_ID.apps.googleusercontent.com', 'cid').replace("const CARPETA_ID = '';", `const CARPETA_ID = '${o.carpetaId ?? ''}';`), ctx);
  return { dormir, pedir: (cuerpo: unknown) => JSON.parse(ctx.doPost({ postData: { contents: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) } }).texto) };
}
const tokenOk = (extra = {}) => ({ aud: 'cid', iss: 'https://accounts.google.com', email: 'ana.perez@gmail.com', email_verified: 'true', exp: String(Math.floor(Date.now() / 1000) + 3000), ...extra });

describe('portero (Code.gs)', () => {
  it('llave válida: devuelve solo lo publicado y el nombre', () => {
    const r = portero().pedir({ llave: 'llave-luis' });
    expect(r).toMatchObject({ ok: true, invitado: { nombre: 'Luis', sexo: 'Masculino' } });
    expect(r.escritos).toHaveLength(1);
    expect(r.sitio.colecciones[0].id).toBe('poemas');
  });
  it('llave inventada: sin acceso y con retardo anti-adivinación', () => {
    const p = portero();
    expect(p.pedir({ llave: 'nope' })).toEqual({ ok: false, error: 'sin_acceso' });
    expect(p.dormir).toHaveBeenCalled();
  });
  it('correo verificado (sin importar mayúsculas) entra', () => {
    expect(portero({ token: tokenOk() }).pedir({ idToken: 'abc' })).toMatchObject({ ok: true, invitado: { nombre: 'Ana' } });
  });
  it.each([
    ['token para otra aplicación', { aud: 'otra' }],
    ['correo sin verificar', { email_verified: 'false' }],
    ['token caducado', { exp: String(Math.floor(Date.now() / 1000) - 10) }],
    ['emisor falso', { iss: 'evil.com' }],
    ['correo que no está invitado', { email: 'intruso@gmail.com' }],
  ])('rechaza: %s', (_n, extra) => {
    expect(portero({ token: tokenOk(extra) }).pedir({ idToken: 'abc' })).toEqual({ ok: false, error: 'sin_acceso' });
  });
  it('Google rechaza el token (HTTP 400)', () => {
    expect(portero({ token: null }).pedir({ idToken: 'basura' }).error).toBe('sin_acceso');
  });
  it('invitado desactivado no entra, ni por llave ni por correo', () => {
    expect(portero().pedir({ llave: 'llave-baja' }).ok).toBe(false);
    expect(portero({ token: tokenOk({ email: 'baja@gmail.com' }) }).pedir({ idToken: 'x' }).ok).toBe(false);
  });
  it('un invitado sin correo no se cuela con un correo vacío', () => {
    expect(portero({ token: tokenOk({ email: '' }) }).pedir({ idToken: 'x' }).ok).toBe(false);
  });
  it('petición vacía o malformada', () => {
    expect(portero().pedir({}).error).toBe('sin_acceso');
    expect(portero().pedir('no es json').error).toBe('error');
  });
  it('sin carpeta / sin publicar todavía', () => {
    expect(portero({ sinCarpeta: true }).pedir({ llave: 'llave-ana' }).error).toBe('sin_carpeta');
    expect(portero({ publicado: null }).pedir({ llave: 'llave-ana' })).toMatchObject({ ok: true, escritos: [] });
  });
  it('con CARPETA_ID usa esa carpeta', () => {
    expect(portero({ carpetaId: 'abc123' }).pedir({ llave: 'llave-ana' }).ok).toBe(true);
  });
});

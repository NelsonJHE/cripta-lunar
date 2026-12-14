import { prepararGuardado } from '../utils/persist';
import { escritoAMarkdown, markdownAEscrito, nombreArchivo } from '../utils/markdown';
import type { GuestReader, ManuscriptData, Writing } from '../types/library';
import * as drive from './driveApi';
import { pedirToken } from './google';

export const NOMBRE_CARPETA = 'Cripta Lunar';
const P = 'cripta_lunar_';
export const CLAVES = {
  escritos: P + 'local_writings_v1', manuscritos: P + 'manuscripts_v1', colecciones: P + 'collections_v1',
  emociones: P + 'emotions_v1', cuaderno: P + 'notebook_v1', invitados: P + 'guests_v2', perfil: P + 'profile_v1',
};
export const K_CARPETA = P + 'carpeta_id';
/** Escritos que este navegador ya ha sincronizado: solo esos se pueden mandar a la papelera. */
export const K_CONOCIDOS = P + 'conocidos';
const leer = <T>(k: string, def: T): T => {
  try { return JSON.parse(localStorage.getItem(k) || '') ?? def; } catch { return def; }
};

async function hash(texto: string): Promise<string> {
  if (globalThis.crypto?.subtle) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
  }
  let h = 0x811c9dc5; // alternativa para contextos sin crypto.subtle
  for (let i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return `f${(h >>> 0).toString(16)}-${texto.length}`;
}

/* Para saber qué cambió, y dónde, desde la última sincronización. */
const K_BASE = P + 'base';
const K_HUELLA = P + 'huella';
interface Base { w: Record<string, { h?: string; r: string; l: string }>; j: Record<string, { h?: string; l: string }> }
const leerBase = () => leer<Base>(K_BASE, { w: {}, j: {} });

export const huella = () => Object.values(CLAVES).map((k) => localStorage.getItem(k) ?? '').join('\u0001');
export const hayPendientes = () => hash(huella()).then((h) => h !== localStorage.getItem(K_HUELLA));

/** Todo lo que no es texto: si esto cambia, se guarda solo. */
export const firma = () => JSON.stringify([
  leer<Writing[]>(CLAVES.escritos, []).map((w) => [w.id, w.isDraft, w.isFavorite, w.collectionId, w.emotion, w.coverImage, w.passwordLock?.data ? w.passwordLock.salt : '']),
  ...[CLAVES.invitados, CLAVES.colecciones, CLAVES.emociones, CLAVES.perfil].map((k) => localStorage.getItem(k)),
]);

export class CambioRemoto extends Error {
  constructor() { super('Hay cambios hechos desde otro dispositivo. Pulsa «Actualizar».'); }
}

const huellaEscrito = (w: Writing, m?: ManuscriptData) => hash(escritoAMarkdown(w) + JSON.stringify(m ?? null));
const jsonLocales = () => ({
  'biblioteca.json': { version: 1, perfil: leer(CLAVES.perfil, null), colecciones: leer(CLAVES.colecciones, []), emociones: leer(CLAVES.emociones, []) },
  'cuaderno.json': { secciones: leer(CLAVES.cuaderno, []) },
  'invitados.json': { invitados: leer<GuestReader[]>(CLAVES.invitados, []) },
});

interface Raiz { id: string; escritos: string }
async function raiz(token: string, crear: boolean): Promise<Raiz | null> {
  let r = await drive.buscarCarpeta(token, NOMBRE_CARPETA);
  if (!r) { if (!crear) return null; r = await drive.crearCarpeta(token, NOMBRE_CARPETA); }
  let e = await drive.buscarCarpeta(token, 'escritos', r.id);
  if (!e && crear) e = await drive.crearCarpeta(token, 'escritos', r.id);
  return { id: r.id, escritos: e?.id ?? '' };
}

const cifrado = (w: Writing) => w.passwordLock?.algorithm === 'AES-GCM' && !!w.passwordLock.data;
const aHtml = (t: string) => t.trim()
  ? t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('')
  : '';

/** Lo que reciben los invitados: lo publicado. Lo protegido viaja cifrado. */
export function construirPublicado(
  escritos: Writing[], manus: Record<string, ManuscriptData>, colecciones: unknown, emociones: unknown,
) {
  const visibles = escritos.filter((w) => !w.isDraft && (!w.passwordLock || cifrado(w)));
  return { sitio: { colecciones, emociones }, escritos: visibles.map((w) => (w.passwordLock
    ? { ...w, content: '', excerpt: '', manuscrito: null }
    : { ...w, manuscrito: manus[w.id] ?? null })) };
}

export interface ResultadoGuardado { escritos: number; subidos: number; papelera: number; visibles: number; protegidos: number; carpetaId: string }

/**
 * Drive es la fuente de verdad: un .md por escrito, más biblioteca/cuaderno/manuscritos/invitados
 * en JSON y `publicado.json`, el resumen que lee el portero. Solo se sube lo que cambió.
 */
export async function guardarEnDrive(): Promise<ResultadoGuardado> {
  const token = await pedirToken(); // primero: la ventana de Google exige un clic reciente
  await prepararGuardado();
  const r = (await raiz(token, true))!;
  const escritos = leer<Writing[]>(CLAVES.escritos, []);
  const manus = leer<Record<string, ManuscriptData>>(CLAVES.manuscritos, {});

  const existentes = await drive.listar(token, r.escritos);
  const porId = new Map(existentes.filter((f) => f.appProperties?.id).map((f) => [f.appProperties!.id, f]));
  // Protección: un navegador vacío no debe mandar a la papelera lo que hay en Drive.
  const conocidos = new Set(leer<string[]>(K_CONOCIDOS, []));
  if (!escritos.length && porId.size && !conocidos.size) throw new Error('Este navegador no tiene escritos pero tu carpeta de Drive sí. Actualiza antes de guardar.');

  const vivos = new Set(escritos.map((w) => w.id));
  const sueltos = new Map((await drive.listar(token, r.id, ` and mimeType!='${drive.CARPETA}'`)).map((f) => [f.name, f]));
  const base = leerBase();
  const cambiadoFuera =
    [...porId.keys()].some((id) => !vivos.has(id) && !conocidos.has(id)) ||
    Object.entries(base.w).some(([id, b]) => (porId.has(id) ? !!b.h && porId.get(id)!.appProperties?.h !== b.h : vivos.has(id))) ||
    Object.entries(base.j).some(([n, b]) => !!b.h && sueltos.get(n)?.appProperties?.h !== b.h);
  if (cambiadoFuera) throw new CambioRemoto();
  const foto = await hash(huella());
  const nueva: Base = { w: {}, j: {} };

  let subidos = 0;
  let papelera = 0;
  const tareas: Array<() => Promise<unknown>> = [];
  for (const w of escritos) {
    const md = escritoAMarkdown(w);
    const nombre = nombreArchivo(w);
    const h = await hash(nombre + md);
    const previo = porId.get(w.id);
    nueva.w[w.id] = { h, r: await hash(nombre + md + JSON.stringify(manus[w.id] ?? null)), l: await huellaEscrito(w, manus[w.id]) };
    if (previo?.appProperties?.h === h) continue;
    tareas.push(async () => {
      await drive.subir(token, { id: previo?.id, nombre, mime: 'text/markdown', contenido: md, padre: r.escritos, appProperties: { id: w.id, h } });
      subidos++;
    });
  }
  porId.forEach((f, id) => { if (!vivos.has(id)) tareas.push(async () => { await drive.aPapelera(token, f.id); papelera++; }); });
  await drive.enParalelo(tareas, 4);

  const colecciones = leer(CLAVES.colecciones, []);
  const emociones = leer(CLAVES.emociones, []);
  const json = async (nombre: string, objeto: unknown) => {
    const texto = JSON.stringify(objeto, null, 2);
    const h = await hash(texto);
    const previo = sueltos.get(nombre);
    if (nombre !== 'publicado.json') nueva.j[nombre] = { h, l: await hash(JSON.stringify(objeto)) };
    if (previo?.appProperties?.h === h) return;
    await drive.subir(token, { id: previo?.id, nombre, mime: 'application/json', contenido: texto, padre: r.id, appProperties: { h } });
    subidos++;
  };
  const locales = jsonLocales();
  await json('biblioteca.json', locales['biblioteca.json']);
  await json('cuaderno.json', locales['cuaderno.json']);
  await json('manuscritos.json', manus);
  await json('invitados.json', locales['invitados.json']);
  const publicado = construirPublicado(escritos, manus, colecciones, emociones);
  await json('publicado.json', publicado);

  try {
    localStorage.setItem(K_CONOCIDOS, JSON.stringify([...vivos])); localStorage.setItem(K_CARPETA, r.id);
    localStorage.setItem(K_BASE, JSON.stringify(nueva)); localStorage.setItem(K_HUELLA, foto);
  } catch { /* sin almacenamiento */ }
  return {
    escritos: escritos.length, subidos, papelera, visibles: publicado.escritos.length, carpetaId: r.id,
    protegidos: escritos.filter((w) => !w.isDraft && w.passwordLock && !cifrado(w)).length,
  };
}

/**
 * Trae lo de Drive sin perder lo escrito aquí y aún sin guardar. Si ambos lados cambiaron el mismo
 * texto, queda además una copia. Devuelve true si hay algo local pendiente de guardar.
 * Llamar solo con el editor cerrado (antes de abrir la app).
 */
export async function traerDeDrive(): Promise<boolean> {
  const token = await pedirToken();
  const r = await raiz(token, false);
  if (!r) throw new Error('Todavía no hay una carpeta «Cripta Lunar» creada por esta app en tu Drive.');
  const [lista, md] = await Promise.all([
    drive.listar(token, r.id, ` and mimeType!='${drive.CARPETA}'`),
    r.escritos ? drive.listar(token, r.escritos) : Promise.resolve([]),
  ]);
  const sueltos = new Map(lista.map((f) => [f.name, f]));
  const json = async (nombre: string) => {
    const f = sueltos.get(nombre);
    return f ? JSON.parse(await drive.leerTexto(token, f.id)) : undefined;
  };
  const [biblioteca, cuaderno, manus, invitados] = await Promise.all(
    ['biblioteca.json', 'cuaderno.json', 'manuscritos.json', 'invitados.json'].map(json),
  );
  const archivos = md.filter((f) => f.name.endsWith('.md'));
  const textos = await drive.enParalelo(archivos.map((f) => () => drive.leerTexto(token, f.id)), 6);
  const manuscritos: Record<string, ManuscriptData> = manus ?? {};
  const manusLocales = leer<Record<string, ManuscriptData>>(CLAVES.manuscritos, {});
  const locales = new Map(leer<Writing[]>(CLAVES.escritos, []).map((w) => [w.id, w]));
  const conocidos = new Set(leer<string[]>(K_CONOCIDOS, []));
  const base = leerBase();
  const nueva: Base = { w: {}, j: {} };
  const escritos: Writing[] = [];
  const enDrive = new Set<string>();
  let pendiente = false;
  const conservarLocal = (w: Writing) => {
    escritos.push(w);
    pendiente = true;
    if (manusLocales[w.id]) manuscritos[w.id] = manusLocales[w.id];
    else delete manuscritos[w.id];
  };

  for (let i = 0; i < textos.length; i++) {
    const w = markdownAEscrito(textos[i]);
    if (!w) continue;
    enDrive.add(w.id);
    const h = archivos[i].appProperties?.h;
    const remoto = await hash(archivos[i].name + textos[i] + JSON.stringify(manuscritos[w.id] ?? null));
    // Editado a mano en Drive: manda el .md sobre la copia con formato.
    if (h && !w.passwordLock && manuscritos[w.id] && h !== await hash(archivos[i].name + textos[i])) {
      manuscritos[w.id] = { introHtml: aHtml(w.content), divisions: [], planningCards: manuscritos[w.id].planningCards ?? [] };
    }
    const antes = base.w[w.id];
    nueva.w[w.id] = { h, r: remoto, l: await huellaEscrito(w, manuscritos[w.id]) };
    const mio = locales.get(w.id);
    const cambioRemoto = !antes || antes.r !== remoto;
    if (!mio) {
      if (antes && !cambioRemoto) pendiente = true; // borrado aquí: sigue borrado
      else escritos.push(w);
      continue;
    }
    const cambioLocal = antes
      ? antes.l !== await huellaEscrito(mio, manusLocales[w.id])
      : String(mio.updatedAtISO) > String(w.updatedAtISO);
    if (cambioLocal && !cambioRemoto) { conservarLocal(mio); continue; }
    escritos.push(w);
    const distinto = mio.title !== w.title || (mio.passwordLock
      ? mio.passwordLock.data !== w.passwordLock?.data
      : mio.content.trim() !== w.content.trim());
    if (cambioLocal && distinto) {
      const copia = { ...mio, id: `${mio.id}-copia-${Date.now()}`, title: `${mio.title} (copia de este equipo)`, isDraft: true };
      escritos.push(copia);
      if (manusLocales[mio.id]) manuscritos[copia.id] = manusLocales[mio.id];
      pendiente = true;
    }
  }

  // Lo que solo está aquí: nuevo, o borrado en otro equipo.
  for (const w of locales.values()) {
    if (enDrive.has(w.id)) continue;
    const antes = base.w[w.id];
    if (antes ? antes.l !== await huellaEscrito(w, manusLocales[w.id]) : !conocidos.has(w.id)) conservarLocal(w);
  }
  escritos.sort((a, b) => b.dateISO.localeCompare(a.dateISO) || String(b.updatedAtISO).localeCompare(String(a.updatedAtISO)));
  if (!escritos.length && !biblioteca) throw new Error('La carpeta está vacía: no hay nada que traer.');

  // Listas enteras: se conserva lo local solo si cambió aquí y no en Drive.
  const mios = jsonLocales();
  const remotos = { 'biblioteca.json': biblioteca, 'cuaderno.json': cuaderno, 'invitados.json': invitados };
  const elegidos: Record<string, any> = {};
  for (const [nombre, remoto] of Object.entries(remotos)) {
    if (!remoto) continue;
    const h = sueltos.get(nombre)!.appProperties?.h;
    const antes = base.j[nombre];
    const local = mios[nombre as keyof typeof mios];
    const quedarse = !!antes && antes.h === h && antes.l !== await hash(JSON.stringify(local));
    if (quedarse) pendiente = true;
    elegidos[nombre] = quedarse ? local : remoto;
    nueva.j[nombre] = { h, l: await hash(JSON.stringify(remoto)) };
  }
  const hm = sueltos.get('manuscritos.json')?.appProperties?.h;
  if (hm) nueva.j['manuscritos.json'] = { h: hm, l: '' };

  // Todo se leyó y validó antes de tocar el navegador.
  const poner = (k: string, v: unknown) => { if (v !== undefined && v !== null) localStorage.setItem(k, JSON.stringify(v)); };
  poner(CLAVES.escritos, escritos);
  poner(CLAVES.manuscritos, manuscritos);
  poner(CLAVES.cuaderno, elegidos['cuaderno.json']?.secciones);
  poner(CLAVES.invitados, elegidos['invitados.json']?.invitados);
  poner(CLAVES.colecciones, elegidos['biblioteca.json']?.colecciones);
  poner(CLAVES.emociones, elegidos['biblioteca.json']?.emociones);
  poner(CLAVES.perfil, elegidos['biblioteca.json']?.perfil);
  // Los borrados aquí siguen siendo «conocidos», para mandarlos a la papelera al guardar.
  poner(K_CONOCIDOS, [...enDrive]);
  poner(K_BASE, nueva);
  localStorage.setItem(K_CARPETA, r.id);
  localStorage.setItem(K_HUELLA, pendiente ? '' : await hash(huella()));
  return pendiente;
}

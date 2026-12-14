// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../src/services/google', () => ({ pedirToken: async () => 'tok' }));
import { guardarEnDrive, traerDeDrive, CLAVES, construirPublicado } from '../src/services/sync';
import { escritoAMarkdown, markdownAEscrito, nombreArchivo } from '../src/utils/markdown';
import type { Writing } from '../src/types/library';

const FOLDER = 'application/vnd.google-apps.folder';
type F = { id: string; name: string; parents: string[]; mimeType: string; content: string; appProperties?: Record<string, string>; trashed: boolean };

function drive() {
  const files = new Map<string, F>();
  const log: string[] = [];
  let n = 0;
  const json = (o: unknown) => new Response(JSON.stringify(o), { status: 200 });
  const vista = (f: F) => ({ id: f.id, name: f.name, appProperties: f.appProperties });
  const fake = async (url: string, init: any = {}) => {
    const u = new URL(url);
    const metodo = init.method || 'GET';
    const id = /\/files\/([^/?]+)/.exec(u.pathname)?.[1];
    if (u.pathname === '/drive/v3/files' && metodo === 'GET') {
      const q = u.searchParams.get('q')!;
      const nombre = /name='([^']*)'/.exec(q)?.[1];
      const padre = /'([^']+)' in parents/.exec(q)?.[1];
      const soloCarpetas = q.includes(`mimeType='${FOLDER}'`);
      const sinCarpetas = q.includes(`mimeType!='${FOLDER}'`);
      const res = [...files.values()].filter((f) => !f.trashed
        && (!nombre || f.name === nombre) && (!padre || f.parents.includes(padre))
        && (!soloCarpetas || f.mimeType === FOLDER) && (!sinCarpetas || f.mimeType !== FOLDER));
      return json({ files: res.map(vista) });
    }
    if (u.pathname === '/drive/v3/files' && metodo === 'POST') {
      const b = JSON.parse(init.body); const f: F = { id: 'id' + ++n, name: b.name, parents: b.parents ?? [], mimeType: b.mimeType, content: '', trashed: false };
      files.set(f.id, f); log.push('carpeta ' + b.name); return json(vista(f));
    }
    if (u.pathname.startsWith('/upload/')) {
      const limite = /boundary=(.+)$/.exec(init.headers['Content-Type'])![1];
      const partes = init.body.split(`--${limite}`).filter((p: string) => p.trim() && p.trim() !== '--');
      const meta = JSON.parse(partes[0].split('\r\n\r\n')[1].trim());
      const contenido = partes[1].split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/\r\n$/, '');
      if (metodo === 'POST') {
        const f: F = { id: 'id' + ++n, name: meta.name, parents: meta.parents ?? [], mimeType: 'x', content: contenido, appProperties: meta.appProperties, trashed: false };
        files.set(f.id, f); log.push('crea ' + meta.name); return json(vista(f));
      }
      const f = files.get(id!)!; f.name = meta.name; f.content = contenido; f.appProperties = meta.appProperties ?? f.appProperties;
      log.push('actualiza ' + meta.name); return json(vista(f));
    }
    if (metodo === 'GET' && u.searchParams.get('alt') === 'media') return new Response(files.get(id!)!.content);
    if (metodo === 'PATCH') { files.get(id!)!.trashed = JSON.parse(init.body).trashed; log.push('papelera ' + files.get(id!)!.name); return json({}); }
    return new Response('?', { status: 404 });
  };
  return { fake, files, log, hijos: (nombre: string) => [...files.values()].filter((f) => f.parents.includes([...files.values()].find((c) => c.name === nombre)!.id) && !f.trashed) };
}

const w = (id: string, titulo: string, o: Partial<Writing> = {}): Writing => ({
  id, title: titulo, collectionId: 'poemas', categoryLabel: 'Poema', dateISO: '2026-11-01', displayDate: '1 nov. 2026',
  excerpt: 'resumen', content: `Texto de «${titulo}»\n\nSegundo párrafo: "comillas" y ñandú.`, isFavorite: false, isDraft: false, emotion: 'Serenidad', ...o,
});
const guardarLocal = (k: string, v: unknown) => localStorage.setItem(k, JSON.stringify(v));

let d: ReturnType<typeof drive>;
beforeEach(() => {
  localStorage.clear(); d = drive(); vi.stubGlobal('fetch', d.fake);
});

describe('markdown', () => {
  it('ida y vuelta sin perder datos (incluida la contraseña)', () => {
    const o = w('local-123', 'Noches de silencio', { isDraft: true, isFavorite: true, passwordLock: { algorithm: 'SHA-256', salt: 's', hash: 'h' } as any, coverImage: '/src/assets/x.jpg', updatedAtISO: '2026-12-01T10:00:00Z' });
    expect(markdownAEscrito(escritoAMarkdown(o))).toEqual(o);
  });
  it('el archivo es legible y compatible con YAML', () => {
    const md = escritoAMarkdown(w('a1', 'Hola'));
    expect(md.startsWith('---\n')).toBe(true);
    expect(md).toContain('titulo: "Hola"');
    expect(md).toContain('publicado: true');
    expect(md).toContain('Texto de «Hola»');
  });
  it('si editas el .md a mano en Drive, se respeta', () => {
    const editado = escritoAMarkdown(w('a1', 'Hola', { isDraft: true })).replace('publicado: false', 'publicado: true');
    expect(markdownAEscrito(editado)!.isDraft).toBe(false);
  });
  it('archivo sin cabecera válida se ignora', () => { expect(markdownAEscrito('solo texto')).toBeNull(); });
  it('nombre estable y sin caracteres raros', () => { expect(nombreArchivo(w('local-1797103559903', '¿Qué será de mí?'))).toBe('que-sera-de-mi-03559903.md'); });
});

describe('guardarEnDrive / traerDeDrive', () => {
  const sembrar = () => {
    guardarLocal(CLAVES.escritos, [w('local-1', 'Publicado'), w('local-2', 'Borrador', { isDraft: true }), w('local-3', 'Con clave', { passwordLock: { salt: 's', hash: 'h' } as any })]);
    guardarLocal(CLAVES.manuscritos, { 'local-1': { introHtml: '<p>hola</p>', divisions: [], planningCards: [] } });
    guardarLocal(CLAVES.colecciones, [{ id: 'poemas', name: 'Poemas' }]);
    guardarLocal(CLAVES.emociones, [{ id: 'e', tone: 'Serenidad' }]);
    guardarLocal(CLAVES.invitados, [{ id: 'llave-ana', name: 'Ana', gmail: 'ana@gmail.com', sex: 'Femenino' }]);
  };

  it('crea la carpeta, un .md por escrito y los json', async () => {
    sembrar();
    const r = await guardarEnDrive();
    expect(r).toMatchObject({ escritos: 3, visibles: 1, protegidos: 1 });
    const nombres = [...d.files.values()].map((f) => f.name).sort();
    expect(nombres).toEqual(expect.arrayContaining(['Cripta Lunar', 'escritos', 'biblioteca.json', 'cuaderno.json', 'manuscritos.json', 'invitados.json', 'publicado.json']));
    expect(nombres.filter((n) => n.endsWith('.md'))).toHaveLength(3);
  });

  it('publicado.json solo lleva lo publicado y sin contraseña, con su manuscrito', async () => {
    sembrar(); await guardarEnDrive();
    const pub = JSON.parse([...d.files.values()].find((f) => f.name === 'publicado.json')!.content);
    expect(pub.escritos.map((e: any) => e.title)).toEqual(['Publicado']);
    expect(pub.escritos[0].manuscrito.introHtml).toBe('<p>hola</p>');
    expect(JSON.stringify(pub)).not.toContain('Con clave');
    expect(JSON.stringify(pub)).not.toContain('"hash"');
  });

  it('una segunda vez sin cambios no sube nada', async () => {
    sembrar(); await guardarEnDrive();
    d.log.length = 0;
    const r = await guardarEnDrive();
    expect(r.subidos).toBe(0);
    expect(d.log).toEqual([]);
  });

  it('un cambio sube solo ese archivo (y renombra si cambia el título)', async () => {
    sembrar(); await guardarEnDrive(); d.log.length = 0;
    const lista = JSON.parse(localStorage.getItem(CLAVES.escritos)!); lista[0].title = 'Nuevo título'; guardarLocal(CLAVES.escritos, lista);
    await guardarEnDrive();
    expect(d.log.filter((l) => l.startsWith('actualiza')).sort()).toEqual(['actualiza nuevo-titulo-' + 'local1'.slice(-8) + '.md', 'actualiza publicado.json'].sort());
    expect([...d.files.values()].filter((f) => f.name.endsWith('.md')).length).toBe(3); // renombrado, no duplicado
  });

  it('borrar un escrito lo manda a la papelera de Drive (no lo destruye)', async () => {
    sembrar(); await guardarEnDrive();
    guardarLocal(CLAVES.escritos, JSON.parse(localStorage.getItem(CLAVES.escritos)!).slice(1));
    const r = await guardarEnDrive();
    expect(r.papelera).toBe(1);
    expect([...d.files.values()].filter((f) => f.trashed)).toHaveLength(1);
  });

  it('un navegador vacío NO manda todo a la papelera', async () => {
    sembrar(); await guardarEnDrive();
    localStorage.clear();
    await expect(guardarEnDrive()).rejects.toThrow(/Actualiza antes/);
    expect([...d.files.values()].filter((f) => f.trashed)).toHaveLength(0);
  });

  it('traer reconstruye todo y respeta el orden, y recarga', async () => {
    sembrar(); await guardarEnDrive();
    const antes = JSON.parse(localStorage.getItem(CLAVES.escritos)!);
    localStorage.clear();
    await traerDeDrive();
    const despues = JSON.parse(localStorage.getItem(CLAVES.escritos)!);
    expect(despues.map((x: Writing) => x.id).sort()).toEqual(antes.map((x: Writing) => x.id).sort());
    expect(despues.find((x: Writing) => x.id === 'local-3').passwordLock).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(CLAVES.manuscritos)!)['local-1'].introHtml).toBe('<p>hola</p>');
    expect(JSON.parse(localStorage.getItem(CLAVES.invitados)!)[0].id).toBe('llave-ana');
    expect(JSON.parse(localStorage.getItem(CLAVES.colecciones)!)[0].id).toBe('poemas');
  });

  it('traer sin carpeta avisa y no toca nada', async () => {
    localStorage.setItem('x', '1');
    await expect(traerDeDrive()).rejects.toThrow(/Todavía no hay una carpeta/);
    expect(localStorage.getItem('x')).toBe('1');
  });

  it('traer con un .md dañado en Drive lo ignora sin romper el resto', async () => {
    sembrar(); await guardarEnDrive();
    const md = [...d.files.values()].find((f) => f.name.endsWith('.md'))!; md.content = 'basura sin cabecera';
    localStorage.clear(); await traerDeDrive();
    expect(JSON.parse(localStorage.getItem(CLAVES.escritos)!)).toHaveLength(2);
  });

  it('construirPublicado: borradores y protegidos fuera', () => {
    expect(construirPublicado([w('a', 'A'), w('b', 'B', { isDraft: true })], {}, [], []).escritos).toHaveLength(1);
  });
});

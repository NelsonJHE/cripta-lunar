import type { Writing } from '../types/library';

/**
 * Cada escrito se guarda en Drive como un .md legible en cualquier editor:
 * una cabecera con sus datos (valores en JSON, compatible con YAML/Pandoc) y el texto.
 */
export function escritoAMarkdown(w: Writing): string {
  const meta: Record<string, unknown> = {
    id: w.id, titulo: w.title, coleccion: w.collectionId, categoria: w.categoryLabel, emocion: w.emotion,
    fecha: w.dateISO, fecha_texto: w.displayDate, actualizado: w.updatedAtISO,
    publicado: !w.isDraft, favorito: w.isFavorite, resumen: w.excerpt, portada: w.coverImage, candado: w.passwordLock,
  };
  const lineas = Object.entries(meta)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
  return `---\n${lineas.join('\n')}\n---\n\n${w.content.trimEnd()}\n`;
}

export function markdownAEscrito(md: string): Writing | null {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?\r?\n?([\s\S]*)$/.exec(md);
  if (!m) return null;
  const meta: Record<string, any> = {};
  for (const linea of m[1].split(/\r?\n/)) {
    const i = linea.indexOf(':');
    if (i < 1) continue;
    const crudo = linea.slice(i + 1).trim();
    try { meta[linea.slice(0, i).trim()] = JSON.parse(crudo); } catch { meta[linea.slice(0, i).trim()] = crudo; }
  }
  if (!meta.id || !meta.titulo) return null;
  const hoy = new Date().toISOString().slice(0, 10);
  return {
    id: String(meta.id), title: String(meta.titulo), collectionId: meta.coleccion ?? '',
    categoryLabel: meta.categoria ?? 'Escrito', emotion: meta.emocion ?? 'Serenidad',
    dateISO: meta.fecha ?? hoy, displayDate: meta.fecha_texto ?? meta.fecha ?? hoy,
    updatedAtISO: meta.actualizado, isDraft: meta.publicado !== true, isFavorite: meta.favorito === true,
    excerpt: meta.resumen ?? '', coverImage: meta.portada, passwordLock: meta.candado,
    content: m[2].replace(/\s+$/, ''),
  };
}

/** Nombre legible y estable: «titulo-del-escrito-a1b2c3d4.md». */
export function nombreArchivo(w: Writing): string {
  const slug = w.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'sin-titulo';
  return `${slug}-${w.id.replace(/[^a-z0-9]/gi, '').slice(-8)}.md`;
}

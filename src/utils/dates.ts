const MESES = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.'];

/** Fecha ISO (AAAA-MM-DD) y fecha legible en español. Sin argumento usa hoy. */
export function formatSpanishDate(iso?: string): { dateISO: string; displayDate: string } {
  const d = iso ? new Date(iso) : new Date();
  const s = isNaN(d.getTime()) ? new Date() : d;
  const mm = String(s.getMonth() + 1).padStart(2, '0');
  const dd = String(s.getDate()).padStart(2, '0');
  return {
    dateISO: `${s.getFullYear()}-${mm}-${dd}`,
    displayDate: `${s.getDate()} ${MESES[s.getMonth()]} ${s.getFullYear()}`,
  };
}

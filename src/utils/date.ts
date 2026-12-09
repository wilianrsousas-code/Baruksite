/**
 * Formata datas ISO (YYYY-MM-DD ou timestamp ISO) no padrão brasileiro ABNT (DD/MM/AAAA).
 */
export function formatPtBrDate(value?: string, fallback = 'Recente'): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  const isoDateMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoDateMatch) {
    const [, year, month, day] = isoDateMatch;
    return `${day}/${month}/${year}`;
  }
  return trimmed;
}

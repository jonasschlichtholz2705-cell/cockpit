// Datumshelfer (Europe/Berlin), Format JJJJ-MM-TT
export const MAX_TAGE_ZURUECK = 7;

export function heuteBerlin(): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
}

export function minusTage(tag: string, n: number): string {
  const d = new Date(tag + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

// Gültiges Datum aus ?datum=…, sonst heute
export function gewaehltesDatum(roh: string | string[] | undefined): string {
  const heute = heuteBerlin();
  const s = Array.isArray(roh) ? roh[0] : roh;
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s) || s > heute || s < minusTage(heute, MAX_TAGE_ZURUECK)) return heute;
  return s;
}

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export function tagLabel(tag: string, heute = heuteBerlin()): string {
  if (tag === heute) return "Heute";
  if (tag === minusTage(heute, 1)) return "Gestern";
  const d = new Date(tag + "T12:00:00Z");
  return `${WT[d.getUTCDay()]} ${tag.slice(8, 10)}.${tag.slice(5, 7)}.`;
}

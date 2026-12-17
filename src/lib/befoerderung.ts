// Beförderung: Stornoquote und BWS im rollierenden Fenster der letzten 12 Abrechnungen (15. und Monatsletzter).
// Mit jeder neuen Abrechnung fällt die älteste raus. Stornoquote = storniert ÷ BWS neu (wie PraeLux → VP Statistik).
// stark = dieselbe Abrechnung nur für die stärkste Struktur; Restbereich = gesamt minus stark. rest = von Hand eingetragen.
export type Abr = { d: string; neu: number; st: number; rest?: number; stark?: { neu: number; st: number } };
export type Plan = { neu?: number; st?: number; rest?: number };
export type Ziel = { ges: number; rest: number; quote: number };
export type Stand = {
  liste: Abr[]; plan: Record<string, Plan>; stichtag?: string; art: "netto" | "brutto"; stq: number;
  restStand?: number; offen?: number; offenRest?: number; ziel: Partial<Ziel>;
};
export const ZIEL: Ziel = { ges: 2600000, rest: 910000, quote: 20 };
export const LEER: Stand = { liste: [], plan: {}, art: "netto", stq: 10, ziel: {} };
export const ANZAHL = 12;

const p2 = (n: number) => String(n).padStart(2, "0");
// nächster Abrechnungstag: nach dem 15. der Monatsletzte, danach der 15. des Folgemonats
export function naechste(d: string) {
  const [y, m, t] = d.split("-").map(Number), letzter = new Date(Date.UTC(y, m, 0)).getUTCDate();
  if (t < 15) return `${y}-${p2(m)}-15`;
  if (t < letzter) return `${y}-${p2(m)}-${p2(letzter)}`;
  return m === 12 ? `${y + 1}-01-15` : `${y}-${p2(m + 1)}-15`;
}
export function leereListe(heute: string): Abr[] {
  let d = `${+heute.slice(0, 4) - 1}${heute.slice(4, 8)}01`;
  const l: Abr[] = [];
  while ((d = naechste(d)) <= heute) l.push({ d, neu: 0, st: 0 });
  return l.slice(-ANZAHL);
}

type Menge = { neu: number; st: number; rest: number | null };
export type Noetig = { ges: number; rest: number | null; quote: number; x: number; grund: "quote" | "rest" | "ges" };
const summe = (l: { neu: number; st: number }[]) => l.reduce((a, x) => ({ neu: a.neu + x.neu, st: a.st + x.st }), { neu: 0, st: 0 });
export const quote = (f: { neu: number; st: number }) => (f.neu > 0 ? (f.st / f.neu) * 100 : null);
export const wert = (f: { neu: number; st: number }, art: Stand["art"]) => (art === "netto" ? f.neu - f.st : f.neu);

// Kleinste neue BWS, mit der alle drei Bedingungen zugleich halten. a = was am Stichtag noch zählt, s = Stornoanteil im Neugeschäft (0–1)
export function noetig(a: Menge, z: Ziel, art: Stand["art"], s: number): Noetig {
  const g = z.quote / 100, f = art === "netto" ? 1 - s : 1;
  const ges = f > 0 ? Math.max(0, (z.ges - wert(a, art)) / f) : Infinity;
  const rest = a.rest == null ? null : f > 0 ? Math.max(0, (z.rest - a.rest) / f) : Infinity;
  const zuviel = a.st - g * a.neu;
  const q = zuviel <= 0 ? 0 : s < g ? zuviel / (g - s) : Infinity;
  const gr = Math.max(ges, rest ?? 0);
  let x = Math.max(gr, q);
  if (s > g && x > -zuviel / (s - g) + 0.5) x = Infinity; // jedes weitere Geschäft verschlechtert die Quote
  return { ges, rest, quote: q, x, grund: x === Infinity || (q > 0 && q >= gr) ? "quote" : (rest ?? 0) > ges ? "rest" : "ges" };
}
export function erfuellt(f: Menge, z: Ziel, art: Stand["art"]) {
  const q = quote(f);
  return { ges: wert(f, art) >= z.ges, rest: f.rest == null ? null : f.rest >= z.rest, quote: q == null ? null : q <= z.quote };
}

export const restZeile = (x: Abr, art: Stand["art"]) => x.rest ?? (x.stark ? wert(x, art) - wert(x.stark, art) : undefined);

export function rechne(S: Stand) {
  const z: Ziel = { ...ZIEL, ...S.ziel }, s = S.stq / 100;
  const ist = [...S.liste].sort((a, b) => a.d.localeCompare(b.d)).slice(-ANZAHL);
  const restJe = ist.some((x) => restZeile(x, S.art) != null); // Restbereich je Abrechnung bekannt? Dann fällt auch er mit raus
  const restVon = (l: Abr[]) => (restJe ? l.reduce((a, x) => a + (restZeile(x, S.art) ?? 0), 0) : S.restStand ?? null);
  const jetzt = { ...summe(ist), rest: restVon(ist) };
  const neue: { neu: number; st: number; rest: number }[] = [];
  const zukunft = [];
  let d = ist.at(-1)?.d ?? "";
  for (let k = 1; d && k <= ANZAHL; k++) {
    d = naechste(d);
    const p: Plan = S.plan[d] ?? {}, neu = p.neu ?? 0, zeile = { neu, st: p.st ?? Math.round(neu * s), rest: p.rest ?? 0 };
    neue.push(zeile);
    const weg = ist.length + k - ANZAHL, bleibt = ist.slice(Math.max(0, weg)), basis: Menge = { ...summe(bleibt), rest: restVon(bleibt) };
    const restNeu = neue.reduce((a, x) => a + x.rest, 0);
    const f: Menge = { ...summe([...bleibt, ...neue]), rest: basis.rest == null && !restNeu ? null : (basis.rest ?? 0) + restNeu };
    zukunft.push({ d, k, p, zeile, raus: weg > 0 ? ist[weg - 1] : null, basis, f, noetig: noetig(basis, z, S.art, s) });
  }
  // ohne eigene Wahl: der Termin, an dem je Abrechnung am wenigsten nötig ist
  const leicht = zukunft.reduce<(typeof zukunft)[number] | null>((a, x) => (!a || x.noetig.x / x.k < a.noetig.x / a.k ? x : a), null);
  return { z, s, ist, restJe, restFehlt: restJe ? ist.filter((x) => restZeile(x, S.art) == null).map((x) => x.d) : [], jetzt, zukunft, leicht, ziel: zukunft.find((x) => x.d === S.stichtag) ?? leicht };
}

// Text aus PraeLux (VP Statistik), kopiert oder aus einem Screenshot gelesen: je Datum … storniert, BWS neu, BWS.
// Übernommen wird nur, was rechnerisch aufgeht (neu − storniert = BWS). Vorzeichen zählen nicht, die gehen beim Erkennen leicht verloren.
export type Fund = { zeilen: Abr[]; unklar: string[]; summe: { neu: number; st: number } | null };
function dreier(t: string) {
  const n = (t.replace(/\d[\d.,]*\s*%/g, " ").replace(/\d[\d.]*,\d{2}(?!\d)/g, " ").match(/\d[\d.]*/g) ?? []).map((x) => Number(x.replace(/\D/g, "")));
  for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) for (let k = j + 1; k < n.length; k++)
    if (n[j] >= 1000 && n[k] > 0 && Math.abs(n[j] - n[i]) === n[k]) return { st: n[i], neu: n[j], zahlen: n };
  return { zahlen: n };
}
export function liesPraelux(text: string): Fund {
  const zeilen = new Map<string, Abr>(), offen = new Set<string>();
  let summe: Fund["summe"] = null;
  for (const t of text.split(/(?=\b\d{2}\.\d{2}\.20\d{2}\b|Gesamt|Freigegeben)/)) {
    const r = dreier(t.replace(/^\d{2}\.\d{2}\.20\d{2}/, ""));
    if (t.startsWith("Gesamt")) { if (!summe && r.neu != null) summe = { neu: r.neu, st: r.st }; continue; }
    if (!/^\d{2}\.\d{2}\.20\d{2}/.test(t)) continue;
    const d = t.slice(0, 10).split(".").reverse().join("-");
    if (r.neu != null) { if (!zeilen.has(d)) zeilen.set(d, { d, neu: r.neu, st: r.st }); }
    else if (r.zahlen.filter((x) => x >= 1000).length >= 2) offen.add(d);
  }
  return { zeilen: [...zeilen.values()].sort((a, b) => a.d.localeCompare(b.d)), unklar: [...offen].filter((d) => !zeilen.has(d)).sort(), summe };
}

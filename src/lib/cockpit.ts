import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { leseAza, speichereAza, type Aza, type AzaVertrag } from "@/lib/aza";
import { ladePraelux } from "@/lib/praelux";
import { createClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { bereiche } from "@/lib/bereiche";
import { heuteBerlin } from "@/lib/datum";

// Cockpit für Jonas: Umsatz-Zeitfenster und Termine aus Elite Call, Akquise aus der Team-App,
// aufgeteilt nach seiner direkten Ebene (wie New Life). Elite Call wird nur gelesen.

export type Kunde = { fk: string; n: string; tg: string; t1: string; t2: string; t3: string; p: number; r: number; g: string };
export type Pot = { fk: string; n: string; tg: string; ig: string; ks: string; ee: string; onb: string; egv: boolean; g: string };
export type Akq = { id: string; n: string; g: string; eoa: number; an: number; tel: number; ter: number; t1: number; t2: number; t3: number; ig: number; owe: number; swe: number; h: number };
export type Zeitraum = "heute" | "gestern" | "woche" | "monat" | "d30";
export type Tag = { d: string; g: string; eoa: number; h: number; ter: number; t1: number; ig: number }; // Akquise je Tag und Linie
export type Gruppe = { id: string; name: string; rest: boolean; position: string | null };

// Provisionssatz in Promille nach PraeLux-Karrieretabelle (Führungslaufbahn)
export function satzVon(position: string | null): number {
  const p = (position ?? "").toLowerCase();
  if (/general/.test(p)) return 35; if (/division/.test(p)) return 33; if (/region/.test(p)) return 31; if (/branchen/.test(p)) return 27;
  if (/teamleit/.test(p)) return 22; if (/senior|\bsb\b/.test(p)) return 17; if (/junior|\bjb\b/.test(p)) return 12;
  if (/gold/.test(p)) return 8; if (/silber/.test(p)) return 7; if (/bronze/.test(p)) return 6; return 5;
}
export type Cockpit = {
  heute: string;
  gruppen: Gruppe[];
  kunden: Kunde[];
  pot: Pot[];
  ziele: Record<string, number>; // Gruppe → BWS-Ziel des Monats
  akquise: Record<Zeitraum, Akq[]>;
  tage: Tag[]; // letzte 30 Tage
  ecFehler: string | null;
  pxFehler: string | null;
  appFehler: string | null;
  aza: (Omit<Aza, "vertraege"> & { vertraege: (AzaVertrag & { g: string })[] }) | null; // Ist-Umsatz aus PraeLux
};

const ECKEY = () => process.env.ELITE_CALL_SECRET_KEY;
const ECURL = () => process.env.ELITE_CALL_URL || "https://djcrpgvdirfanwuligcf.supabase.co";

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
const datum = (v: unknown) => { const s = String(v ?? ""); return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : ""; };
const betrag = (v: unknown) => { const n = typeof v === "number" ? v : parseFloat(String(v ?? "").replace(/\./g, "").replace(",", ".")); return isNaN(n) ? 0 : n; };

export function wochenStart(t: string) {
  const d = new Date(t + "T12:00:00Z"); const w = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - w); return d.toISOString().slice(0, 10);
}

// AzA live aus PraeLux (alle 5 Minuten neu), sonst letzter gespeicherter Stand
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function holeAza(db: any, monat: string): Promise<{ aza: Aza | null; fehler: string | null }> {
  const { aza, fehler } = await ladePraelux(monat);
  if (aza) { speichereAza(db, aza).catch(() => {}); return { aza, fehler: null }; }
  const alt = await leseAza(db).catch(() => null);
  return { aza: alt, fehler };
}

// Ergebnis wird 1 Minute zwischengespeichert: Reiter- und Filterwechsel sind dann sofort da.
export async function ladeCockpit(ichId: string): Promise<Cockpit> {
  "use cache: remote"; // auf Vercel geteilt über alle Server, "use cache" allein hält nur im Speicher einer Instanz
  cacheLife({ stale: 60, revalidate: 60, expire: 600 });
  cacheTag("cockpit");
  const db = createAdminClient();
  const heute = heuteBerlin(), monat = heute.slice(0, 7);
  const d30 = new Date(heute + "T12:00:00Z"); d30.setUTCDate(d30.getUTCDate() - 29);
  const gestern = (() => { const d = new Date(heute + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); })();
  const start = { heute, gestern, woche: wochenStart(heute), monat: monat + "-01", d30: d30.toISOString().slice(0, 10) };
  const vonTag = [start.gestern, start.woche, start.monat, start.d30].sort()[0];
  const ec = ECKEY() ? createClient(ECURL(), ECKEY()!, { auth: { persistSession: false, autoRefreshToken: false } }) : null;

  // Alles, was nicht voneinander abhängt, gleichzeitig laden
  const [{ data: pl, error: pe }, { data: ein }, ecTeam, azaErg] = await Promise.all([
    db.from("partner").select("id, name, fk_id, position, fuehrungskraft, aktiv, archiviert_am"),
    db.from("eintrag").select("partner_id, datum, eoa, antworten, telefonat_terminiert, t0, t1, t2, t3, ig, owe, swe, akquise_h").gte("datum", vonTag).lte("datum", heute),
    ec ? ec.from("team").select("id, name, fk") : Promise.resolve(null),
    holeAza(db, `${monat.slice(5, 7)}.${monat.slice(0, 4)}`),
  ]);
  const { aza: azaRoh, fehler: pxFehler } = azaErg;
  const appFehler = pe ? `Team-App-Daten nicht lesbar (SUPABASE_SECRET_KEY prüfen – muss der Secret Key aus dem Team-App-Projekt sein): ${pe.message}` : null;
  const partner = (pl ?? []).filter((p) => !p.archiviert_am);
  const von = new Map(partner.map((p) => [p.id, p]));
  const direkt = (id: string): string | null => { // Gruppe = Partner direkt unter Jonas, über den id hängt
    if (id === ichId) return "ich";
    let x = von.get(id);
    for (let i = 0; x && i < 50; i++) { if (x.fk_id === ichId) return x.id; x = x.fk_id ? von.get(x.fk_id) : undefined; }
    return null;
  };
  const unter = partner.filter((p) => direkt(p.id) !== null);
  const meinBereich = new Set(bereiche(unter).liste.find((b) => b.mitglieder.includes(ichId))?.mitglieder ?? [ichId]);
  const gruppen: Gruppe[] = [{ id: "ich", name: "Ich (eigene Prozesse)", rest: true, position: von.get(ichId)?.position ?? "Seniorberater" },
    ...unter.filter((p) => p.fk_id === ichId).map((p) => ({ id: p.id, name: p.name, rest: meinBereich.has(p.id), position: p.position ?? null }))
      .sort((a, b) => Number(b.rest) - Number(a.rest) || a.name.localeCompare(b.name))];

  // Name aus Elite Call → Partner der Team-App
  const finde = (name: string) => {
    const n = norm(name); if (!n) return null;
    const exakt = unter.find((p) => norm(p.name) === n); if (exakt) return exakt;
    const [vor, ...rest] = n.split(" "), nach = rest.join(" ");
    let k = unter.filter((p) => norm(p.name).split(" ")[0] === vor || norm(p.name) === vor);
    if (k.length > 1 && nach) k = k.filter((p) => norm(p.name).split(" ").slice(1).join(" ").startsWith(nach.slice(0, 4)));
    return k.length === 1 ? k[0] : null;
  };
  const gruppeVonName = (name: string) => { for (const teil of String(name).split(/[\/,+&]/)) { const p = finde(teil); if (p) return direkt(p.id) ?? "ich"; } return null; };
  // Neue Partner, die (noch) nicht in der Team-App stehen: über den Strukturbaum in Elite Call nach oben gehen,
  // bis ein bekannter Partner kommt (z. B. neuer VP unter Konrad → Konrad → Oles Linie).
  const ecT = (ecTeam && !ecTeam.error ? ecTeam.data ?? [] : []) as { id: string; name: string; fk: string | null }[];
  const ecVon = new Map(ecT.map((t) => [t.id, t]));
  const gruppeTief = (n: string): string | null => {
    const g = gruppeVonName(n); if (g) return g;
    let t = ecT.find((x) => norm(x.name) === norm(n));
    for (let i = 0; t && i < 30; i++) { const h = gruppeVonName(t.name); if (h) return h; t = t.fk ? ecVon.get(t.fk) : undefined; }
    return null;
  };

  // --- Akquise (Team-App, Tabelle eintrag) ---
  const akquise = { heute: [] as Akq[], gestern: [] as Akq[], woche: [] as Akq[], monat: [] as Akq[], d30: [] as Akq[] };
  for (const z of ["heute", "gestern", "woche", "monat", "d30"] as const) {
    const m = new Map<string, Akq>();
    for (const p of unter.filter((p) => p.aktiv)) m.set(p.id, { id: p.id, n: p.id === ichId ? "Ich" : p.name, g: direkt(p.id) ?? "ich", eoa: 0, an: 0, tel: 0, ter: 0, t1: 0, t2: 0, t3: 0, ig: 0, owe: 0, swe: 0, h: 0 });
    for (const e of ein ?? []) {
      if (e.datum < start[z] || (z === "gestern" && e.datum !== gestern)) continue; const a = m.get(e.partner_id); if (!a) continue;
      a.eoa += e.eoa; a.an += e.antworten; a.tel += e.telefonat_terminiert; a.ter += e.t0; a.t1 += e.t1; a.t2 += e.t2; a.t3 += e.t3; a.ig += e.ig; a.owe += e.owe; a.swe += e.swe; a.h += Number(e.akquise_h);
    }
    akquise[z] = [...m.values()];
  }
  const tagMap = new Map<string, Tag>();
  for (const e of ein ?? []) {
    if (e.datum < start.d30) continue; const g = direkt(e.partner_id); if (g === null) continue;
    const k = e.datum + "|" + g, t = tagMap.get(k) ?? { d: e.datum, g, eoa: 0, h: 0, ter: 0, t1: 0, ig: 0 };
    t.eoa += e.eoa; t.h += Number(e.akquise_h); t.ter += e.t0; t.t1 += e.t1; t.ig += e.ig; tagMap.set(k, t);
  }
  const tage = [...tagMap.values()];

  // --- Elite Call (nur lesend, mit eigenem Schlüssel) ---
  const kunden: Kunde[] = [], pot: Pot[] = [], ziele: Record<string, number> = {};
  let ecFehler: string | null = null;
  if (!ec || !ecTeam) ecFehler = "ELITE_CALL_SECRET_KEY fehlt in Vercel – Termine und Umsatz aus Elite Call werden noch nicht geladen.";
  else try {
    const { data: team, error: te } = ecTeam;
    if (te) throw te;
    const ich = (team ?? []).find((t) => norm(t.name) === norm(von.get(ichId)?.name ?? "jonas schlichtholz"));
    if (!ich) throw new Error("In Elite Call gibt es keinen Eintrag mit deinem Namen.");
    const baum = new Set<string>([ich.id]);
    for (let w = true; w;) { w = false; for (const t of team ?? []) if (t.fk && baum.has(t.fk) && !baum.has(t.id)) { baum.add(t.id); w = true; } }
    const name = new Map((team ?? []).map((t) => [t.id, t.name as string]));
    const gruppeFuer = (fk: string, tipp: string) => fk === ich.id ? (gruppeTief(tipp) ?? "ich") : (gruppeTief(name.get(fk) ?? "") ?? gruppeTief(tipp) ?? "ich");
    const ids = [...baum];
    const [{ data: docs, error: de }, { data: goals }] = await Promise.all([
      ec.from("docs").select("collection, fk, data").in("collection", ["um", "vp"]).in("fk", ids),
      ec.from("goals").select("member, months").in("member", ids),
    ]);
    if (de) throw de;
    for (const d of docs ?? []) {
      const x = (d.data ?? {}) as Record<string, unknown>; const fk = name.get(d.fk) ?? ""; const tg = String(x.bereich ?? "");
      if (!String(x.name ?? "").trim()) continue;
      if (d.collection === "um") kunden.push({ fk, n: String(x.name), tg, t1: datum(x.t1), t2: datum(x.t2), t3: datum(x.t3), p: betrag(x.prognose), r: betrag(x.realisiert), g: gruppeFuer(d.fk, tg) });
      else pot.push({ fk, n: String(x.name), tg, ig: datum(x.kg), ks: datum(x.ks), ee: datum(x.ee), onb: datum(x.onb), egv: !!x.egv, g: gruppeFuer(d.fk, tg) });
    }
    for (const z of goals ?? []) {
      const b = betrag((z.months as Record<string, Record<string, unknown>> | null)?.[monat]?.bwsZiel); if (!b) continue;
      const g = z.member === ich.id ? "ich" : (gruppeVonName(name.get(z.member) ?? "") ?? "ich");
      ziele[g] = (ziele[g] ?? 0) + b;
    }
  } catch (e) { ecFehler = "Elite Call nicht erreichbar: " + ((e as Error).message || String(e)); }

  // AzA-Anträge über den Vertriebspartner der direkten Ebene zuordnen ("?" = niemand aus deiner Struktur erkannt)
  const aza = azaRoh ? { ...azaRoh, vertraege: azaRoh.vertraege.map((v) => ({ ...v, g: gruppeTief(v.vp) ?? (v.sv ? gruppeTief(v.sv) : null) ?? "?" })) } : null;
  return { heute, gruppen, kunden, pot, ziele, akquise, tage, ecFehler, appFehler, aza, pxFehler };
}

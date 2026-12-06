import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Aza, AzaVertrag } from "@/lib/aza";

// Liest die AzA direkt aus PraeLux (Antragsstatus → Kundenprozesse), angemeldet mit Jonas' Zugang.
// Zugangsdaten nur als Umgebungsvariablen in Vercel: PRAELUX_BENUTZER, PRAELUX_PASSWORT.
// Gespeichert wird nur: AzA je Monat, und für den laufenden Monat Datum, Kunde, VP und BWS je Kundenprozess.
const BASIS = "https://app.praelux.de";
const UA = "Mozilla/5.0 (Cockpit)";

class Keks {
  private m = new Map<string, string>();
  nimm(res: Response) {
    for (const c of res.headers.getSetCookie()) { const [paar] = c.split(";"); const i = paar.indexOf("="); if (i > 0) this.m.set(paar.slice(0, i).trim(), paar.slice(i + 1).trim()); }
  }
  get kopf() { return [...this.m].map(([k, v]) => `${k}=${v}`).join("; "); }
  wert(k: string) { return this.m.get(k); }
}

async function hole(keks: Keks, pfad: string, init: RequestInit = {}) {
  let url = pfad.startsWith("http") ? pfad : BASIS + pfad;
  let opt: RequestInit = init;
  for (let i = 0; i < 6; i++) {
    const res = await fetch(url, { ...opt, redirect: "manual", cache: "no-store", headers: { "User-Agent": UA, Cookie: keks.kopf, ...(opt.headers ?? {}) } });
    keks.nimm(res);
    const ziel = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && ziel) { url = new URL(ziel, url).href; opt = {}; continue; }
    return res;
  }
  throw new Error("PraeLux: zu viele Weiterleitungen");
}

const zahl = (x: unknown) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
const txt = (x: unknown) => String(x ?? "").trim().slice(0, 120);
const name = (p?: { first_name?: string; last_name?: string; firstname?: string; lastname?: string } | null) =>
  p ? txt(`${p.first_name ?? p.firstname ?? ""} ${p.last_name ?? p.lastname ?? ""}`) : "";

// Fehler werden als Text zurückgegeben: Next.js verschluckt Fehlermeldungen aus "use cache" in Produktion.
export async function ladePraelux(monat: string): Promise<{ aza: Aza | null; fehler: string | null }> {
  "use cache: remote"; // auf Vercel geteilt über alle Server, "use cache" allein hält nur im Speicher einer Instanz
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  cacheTag("praelux");
  try { return { aza: await lade(monat), fehler: null }; }
  catch (e) { return { aza: null, fehler: (e as Error).message || String(e) }; }
}

async function lade(monat: string): Promise<Aza> {
  const benutzer = process.env.PRAELUX_BENUTZER, passwort = process.env.PRAELUX_PASSWORT;
  if (!benutzer || !passwort) throw new Error("PRAELUX_BENUTZER / PRAELUX_PASSWORT fehlen in Vercel");

  const keks = new Keks();
  const login = await (await hole(keks, "/konzept/authentication")).text();
  const token = login.match(/name="_token"\s+value="([^"]+)"/)?.[1] ?? login.match(/value="([^"]+)"\s+name="_token"/)?.[1];
  if (!token) throw new Error("PraeLux: Anmeldeseite nicht lesbar");
  await hole(keks, "/konzept/authentication/login", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Referer: `${BASIS}/konzept/authentication` },
    body: new URLSearchParams({ _token: token, username: benutzer, password: passwort, remember: "on" }).toString(),
  });

  const html = await (await hole(keks, "/aza/vaza")).text();
  const roh = html.match(/<script[^>]*id="az-v-daten"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  if (!roh) throw new Error("PraeLux: Anmeldung fehlgeschlagen (Benutzer/Passwort prüfen)");
  const d = JSON.parse(roh) as { months?: string[]; bws?: { aza?: number; eingereicht?: number }[] };
  const monate = (d.months ?? []).map((m, i) => ({ m, aza: zahl(d.bws?.[i]?.aza), ein: zahl(d.bws?.[i]?.eingereicht) }));

  const vertraege: AzaVertrag[] = [];
  if (monate.some((x) => x.m === monat)) {
    const csrf = html.match(/<meta name="csrf-token" content="([^"]+)"/)?.[1] ?? decodeURIComponent(keks.wert("XSRF-TOKEN") ?? "");
    const res = await hole(keks, `/aza/vaza/month/${monat.replace(".", "-")}`, {
      method: "POST",
      headers: { "X-CSRF-TOKEN": csrf, "X-Requested-With": "XMLHttpRequest", Accept: "application/json" },
    });
    if (res.ok) {
      const j = (await res.json()) as { customerProcesses?: { bws?: number; customer?: { firstname?: string; lastname?: string; mediator?: { first_name?: string; last_name?: string }; supervisor?: { first_name?: string; last_name?: string } }; contracts?: { contract_date?: string }[] }[] };
      for (const p of j.customerProcesses ?? []) {
        const daten = (p.contracts ?? []).map((c) => txt(c.contract_date)).filter(Boolean).sort((a, b) => a.split(".").reverse().join().localeCompare(b.split(".").reverse().join()));
        vertraege.push({ m: monat, d: daten[0] ?? "", k: name(p.customer), vp: name(p.customer?.mediator), sv: name(p.customer?.supervisor), bws: zahl(p.bws) });
      }
    }
  }
  if (!monate.length) throw new Error("PraeLux: keine Monate gefunden");
  return { stand: new Date().toISOString(), monate, vertraege };
}

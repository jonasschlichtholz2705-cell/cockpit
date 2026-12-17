import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Skelett } from "@/components/skelett";
import { Karte } from "@/components/liga";
import { ladeIch } from "@/lib/ich";
import { ladeCockpit, wochenStart, satzVon, type Cockpit, type Akq, type Kunde } from "@/lib/cockpit";
import "./cockpit.css";
import { abmelden } from "./login/actions";
import { Zukunftsrechner } from "./zukunft";
import { Befoerderung } from "./befoerderung";
import { NeuLaden } from "./neu/knopf";
import { BereichWahl } from "./bereich-wahl";

export const metadata: Metadata = { title: "Cockpit" };

type Such = { tab?: string; f?: string; per?: string; win?: string; art?: string };
const eur = (v: number) => `${Math.round(v || 0).toLocaleString("de-DE")} €`;
const keur = (v: number) => (v >= 100000 ? `${Math.round(v / 1000).toLocaleString("de-DE")} Tsd. €` : eur(v));
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : "–");
const zahl = (v: number) => (Math.round(v * 10) / 10).toLocaleString("de-DE");
const plus = (t: string, n: number) => { const d = new Date(t + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const wt = (t: string) => ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(t + "T12:00:00Z").getUTCDay()];
const kurz = (t: string) => `${t.slice(8, 10)}.${t.slice(5, 7)}.`;
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

function fenster(t: string) {
  const [y, m] = t.split("-").map(Number);
  const ende = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  let mo = plus(t, 1); while (new Date(mo + "T12:00:00Z").getUTCDay() !== 1) mo = plus(mo, 1);
  const f15 = +t.slice(8, 10) <= 15 ? t.slice(0, 8) + "15" : new Date(Date.UTC(y, m, 15)).toISOString().slice(0, 10);
  return [{ id: "0", name: "Heute", bis: t }, { id: "1", name: "1 Tag", bis: plus(t, 1) }, { id: "3", name: "3 Tage", bis: plus(t, 3) }, { id: "7", name: "7 Tage", bis: plus(t, 7) },
    { id: "mo", name: "Bis Montag", bis: mo }, { id: "15", name: "Bis 15.", bis: f15 }, { id: "me", name: "Monatsende", bis: ende }]
    .sort((a, b) => a.bis.localeCompare(b.bis)); // chronologisch, damit die Liste von oben nach unten wächst
}

function rechne(C: Cockpit, sel: (g: string) => boolean) {
  const t = C.heute, M = t.slice(0, 7), imM = (d: string) => !!d && d.slice(0, 7) === M;
  const K = C.kunden.filter((k) => sel(k.g)), P = C.pot.filter((p) => sel(p.g));
  // Realisiert = AzA laut PraeLux (Ist), nur wenn PraeLux nicht da ist: Elite Call "realisiert"
  const mKey = `${t.slice(5, 7)}.${t.slice(0, 4)}`;
  const vertr = C.aza?.monate.some((m) => m.m === mKey) ? C.aza.vertraege.filter((v) => v.m === mKey && sel(v.g)) : null;
  const quelle = vertr ? "PraeLux" : "Elite Call";
  const imAza = (n: string) => !!vertr && vertr.some((v) => { const a = v.k.toLowerCase(), b = n.toLowerCase().trim(); return !!b && (a.startsWith(b) || b.startsWith(a)); });
  const real = vertr ? vertr.reduce((s, v) => s + v.bws, 0) : K.filter((k) => k.r > 0 && imM(k.t3)).reduce((s, k) => s + k.r, 0);
  const fix = K.filter((k) => k.t3 && k.t3 >= t && k.p > 0 && !(k.r > 0) && !imAza(k.n));
  const ueber = K.filter((k) => k.t3 && k.t3 < t && k.p > 0 && !(k.r > 0) && !imAza(k.n));
  const offen = K.filter((k) => k.p > 0 && !(k.r > 0) && !imAza(k.n)).reduce((s, k) => s + k.p, 0);
  const fen = fenster(t).map((w, i, alle) => {
    const vor = i ? alle[i - 1].bis : "", l = fix.filter((k) => k.t3 <= w.bis);
    const neu = fix.filter((k) => k.t3 > vor && k.t3 <= w.bis).sort((a, b) => a.t3.localeCompare(b.t3));
    return { ...w, summe: l.reduce((s, k) => s + k.p, 0), n: l.length, neu, plus: neu.reduce((s, k) => s + k.p, 0) };
  });
  const anz = { t1: K.filter((k) => imM(k.t1)).length, t2: K.filter((k) => imM(k.t2)).length, t3: K.filter((k) => imM(k.t3)).length, abs: vertr ? vertr.length : K.filter((k) => k.r > 0 && imM(k.t3)).length,
    ig: P.filter((p) => imM(p.ig)).length, ks: P.filter((p) => imM(p.ks)).length, ee: P.filter((p) => imM(p.ee)).length, onb: P.filter((p) => imM(p.onb)).length, pot: P.length, egv: P.filter((p) => p.egv).length };
  const ziel = Object.entries(C.ziele).filter(([g]) => sel(g)).reduce((s, [, v]) => s + v, 0);
  const eu = (f: (k: Kunde) => boolean, w: (k: Kunde) => number) => K.filter(f).reduce((s, k) => s + w(k), 0);
  const umsatz = { t1: eu((k) => imM(k.t1), (k) => k.p), t2: eu((k) => imM(k.t2), (k) => k.p), t3: eu((k) => imM(k.t3), (k) => k.p), abs: real };
  return { K, P, real, ueber, offen, fen, anz, umsatz, ziel, quelle, vertr };
}
const summe = (l: Akq[]) => l.reduce((s, a) => ({ eoa: s.eoa + a.eoa, an: s.an + a.an, tel: s.tel + a.tel, ter: s.ter + a.ter, t1: s.t1 + a.t1, ig: s.ig + a.ig, h: s.h + a.h }), { eoa: 0, an: 0, tel: 0, ter: 0, t1: 0, ig: 0, h: 0 });

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
const POKAL = "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3";
const KAL = "M3 5h18v16H3zM3 10h18M8 3v4M16 3v4";
const LEUTE = "M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-5-6.7";
const VERLAUF = "M3 3v18h18M7 15l4-4 3 3 6-7";
const STAT = "M4 20V10M10 20V4M16 20v-7M22 20H2";
const ZIELSCHEIBE = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z";
const PFEIL = "M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z";

const PFLICHT = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY"] as const;

async function Inhalt({ searchParams }: { searchParams: Promise<Such> }) {
  await connection();
  const fehlt = PFLICHT.filter((k) => !process.env[k]);
  if (fehlt.length) return <Karte>In Vercel fehlen noch Umgebungsvariablen: <b>{fehlt.join(", ")}</b>. Eintragen und neu deployen.</Karte>;
  const { ich } = await ladeIch();
  if (!ich) redirect("/login");
  if (ich.rolle !== "admin") return <Karte>Das Cockpit ist nur für Jonas.</Karte>;
  const sp = await searchParams, C = await ladeCockpit(ich.id);
  const tab = sp.tab ?? "umsatz", per = (["heute", "gestern", "woche", "monat", "d30"].includes(sp.per ?? "") ? sp.per : "woche") as "heute" | "gestern" | "woche" | "monat" | "d30";
  const filter = [{ id: "alle", name: "Gesamt", sum: true }, { id: "rest", name: "Restbereich", sum: true }, ...C.gruppen.map((g) => ({ ...g, sum: false }))];
  const f = filter.some((x) => x.id === sp.f) ? sp.f! : "alle";
  const istRest = (g: string) => !!C.gruppen.find((x) => x.id === g)?.rest;
  const sel = (g: string) => f === "alle" || (f === "rest" ? istRest(g) : f === g);
  const fName = filter.find((x) => x.id === f)!.name;
  const gName = (g: string) => C.gruppen.find((x) => x.id === g)?.name.replace(" (eigene Prozesse)", "") ?? "–";
  const href = (neu: Such) => { const q = new URLSearchParams(); for (const [k, v] of Object.entries({ tab, f, per, win: sp.win, art: sp.art, ...neu })) if (v) q.set(k, v); return `/?${q}`; };
  const R = rechne(C, sel), monatName = MONATE[+C.heute.slice(5, 7) - 1];

  const kopf = (
    <>
      <div>
        <h1>Cockpit</h1>
        <div className="zeile"><p className="sub" style={{ margin: 0 }}>{kurz(C.heute)} · PraeLux, Elite Call und Team-App · aktualisiert sich jede Minute</p><NeuLaden /></div>
      </div>
      <div className="leiste">
        <nav className="reiter">
          {([["umsatz", "Umsatz", POKAL], ["ebene", "Direkte Ebene", LEUTE], ["akquise", "Akquise", PFEIL], ["termine", "Termine", KAL], ["verlauf", "Verlauf", VERLAUF], ["statistik", "Statistik", STAT], ["befoerderung", "Beförderung", ZIELSCHEIBE]] as const)
            .map(([k, l, ic]) => <Link key={k} href={href({ tab: k })} className={tab === k ? "an" : ""}><Icon d={ic} /><span>{l}</span></Link>)}
        </nav>
        <BereichWahl wert={f} optionen={filter.map((x) => ({ id: x.id, name: x.name, href: href({ f: x.id }), sum: !!x.sum }))} />
      </div>
      {C.appFehler && <div className="warn">{C.appFehler}</div>}
      {C.ecFehler && <div className="warn">{C.ecFehler}</div>}
      {C.pxFehler && <div className="warn">PraeLux: {C.pxFehler}{C.aza ? " – zeige letzten Stand." : ""}</div>}
      {(() => { const mk = `${C.heute.slice(5, 7)}.${C.heute.slice(0, 4)}`, o = C.aza?.vertraege.filter((v) => v.m === mk && v.g === "?") ?? [];
        return o.length > 0 && <div className="warn">{o.length} AzA keinem Bereich zugeordnet (zählt nur bei Gesamt): {o.map((v) => `${v.k} über ${v.vp}${v.sv ? ` (FK ${v.sv})` : ""}`).join(", ")}. Partner in der Team-App unter der richtigen Führungskraft anlegen.</div>; })()}
    </>
  );

  if (tab === "befoerderung") return <div className="ck">{kopf}<h2>Beförderung</h2><Befoerderung heute={C.heute} /></div>;

  if (tab === "ebene") {
    const fx = (r: ReturnType<typeof rechne>, id: string) => r.fen.find((x) => x.id === id)!.summe;
    const daten = C.gruppen.map((g) => {
      const r = rechne(C, (x) => x === g.id), a = summe(C.akquise.woche.filter((x) => x.g === g.id));
      return { g, r, a, fm: fx(r, "me"), f7: fx(r, "7") };
    }).sort((x, y) => y.r.real + y.fm - (x.r.real + x.fm) || y.r.offen - x.r.offen);
    const mx = Math.max(1, ...daten.map((d) => d.r.real + d.fm));
    const block = (name: string, s: (g: string) => boolean, hervor = false) => {
      const r = rechne(C, s), fm = fx(r, "me");
      return (
        <div className={`kachel ${hervor ? "hervor" : ""}`}><div className="lab">{name}</div><div className="gross">{keur(r.real + fm)}</div>
          <div className="notiz">{eur(r.real)} realisiert · {eur(fm)} fixiert{r.ziel ? ` · ${pct(r.real + fm, r.ziel)} vom Ziel` : ""}</div></div>
      );
    };
    const karte = ({ g, r, a, fm, f7 }: (typeof daten)[number]) => {
      const leer = !r.real && !fm && !r.offen && !a.eoa && !r.anz.pot;
      return (
        <div key={g.id} className={`karte pk ${leer ? "leer" : ""}`}>
          <div className="pk-kopf"><b>{g.id === "ich" ? "Ich (eigene Prozesse)" : g.name}</b><span className={`pill ${g.rest ? "ok" : "neutral"}`}>{g.rest ? "Restbereich" : "eigene Linie"}</span></div>
          <div className="pk-zahlen">
            <div><div className="lab">Realisiert</div><div className="mittel">{keur(r.real)}</div></div>
            <div><div className="lab">Fixiert Monat</div><div className="mittel">{keur(fm)}</div><div className="notiz">davon 7 Tage {keur(f7)}</div></div>
            <div><div className="lab">Offene Prognose</div><div className="mittel">{keur(r.offen)}</div></div>
          </div>
          <div className="meter"><i style={{ left: 0, width: `${(r.real / mx) * 100}%`, background: "var(--r)" }} /><i style={{ left: `${(r.real / mx) * 100}%`, width: `${(fm / mx) * 100}%`, background: "rgba(224,68,58,.4)" }} /></div>
          <div className="pk-reihen">
            <div><span>Mandanten</span><b>T1 {r.anz.t1} · T2 {r.anz.t2} · T3 {r.anz.t3}</b></div>
            <div><span>Partner</span><b>IG {r.anz.ig} · KS {r.anz.ks} · EE {r.anz.ee} · ONB {r.anz.onb} · Pot. {r.anz.pot}</b></div>
            <div><span>Akquise Woche</span><b>{a.eoa.toLocaleString("de-DE")} EOAs · {a.tel} Tel.</b></div>
          </div>
        </div>
      );
    };
    return (
      <div className="ck">{kopf}
        <h2>Direkte Ebene im {monatName}</h2>
        <div className="raster drei">
          {block("Restbereich", istRest, true)}
          {block("Eigene Linien", (x) => !istRest(x))}
          {block("Gesamt", () => true)}
        </div>
        <p className="sub">Große Zahl = realisiert plus fest terminierte T3 bis Monatsende. Balken: rot realisiert, hell fixiert.</p>
        {(() => {
          const ich = satzVon(C.gruppen.find((g) => g.id === "ich")?.position ?? null);
          const zeilen = daten.map((d) => {
            const diff = d.g.id === "ich" ? ich : Math.max(0, ich - satzVon(d.g.position));
            return { d, diff, ist: (d.r.real * diff) / 1000, pot: ((d.r.real + d.fm) * diff) / 1000, plan: ((d.r.real + d.r.offen) * diff) / 1000 };
          }).sort((a, b) => b.plan + b.pot - (a.plan + a.pot));
          const S = zeilen.reduce((s, z) => ({ ist: s.ist + z.ist, pot: s.pot + z.pot, plan: s.plan + z.plan }), { ist: 0, pot: 0, plan: 0 });
          return (
            <div className="karte"><div className="kt"><Icon d={POKAL} />Dein Verdienst im {monatName}</div>
              <div className="raster drei" style={{ marginBottom: 12 }}>
                <div className="kachel"><div className="lab">Ist</div><div className="gross">{eur(S.ist)}</div><div className="notiz">auf realisierte AzA · ausgezahlt {eur(S.ist * 0.8)}</div></div>
                <div className="kachel"><div className="lab">Fixiert</div><div className="gross">{eur(S.pot)}</div><div className="notiz">realisiert plus fixierte T3 · ausgezahlt {eur(S.pot * 0.8)}</div></div>
                <div className="kachel hervor"><div className="lab">Bei Umsatzprognose</div><div className="gross">{eur(S.plan)}</div><div className="notiz">realisiert plus alle offenen Prognosen · ausgezahlt {eur(S.plan * 0.8)}</div></div>
              </div>
              <div className="tab" style={{ border: 0, background: "none" }}><table><thead><tr><th>Direkter</th><th>Dein Satz</th><th>Ist</th><th>Fixiert</th><th>Prognose</th></tr></thead><tbody>
                {zeilen.map(({ d, diff, ist, pot, plan }) => <tr key={d.g.id}>
                  <td>{d.g.id === "ich" ? "Ich (Eigengeschäft)" : d.g.name}<div className="notiz">{d.g.id === "ich" ? "voller Satz" : d.g.position ?? "Trainee?"}</div></td>
                  <td>{diff} ‰</td>
                  <td>{eur(ist)}<div className="notiz">{keur(d.r.real)} BWS</div></td>
                  <td>{eur(pot)}<div className="notiz">{keur(d.r.real + d.fm)} BWS</div></td>
                  <td><b>{eur(plan)}</b><div className="notiz">{keur(d.r.real + d.r.offen)} BWS</div></td></tr>)}
                <tr><td><b>Gesamt</b></td><td></td><td><b>{eur(S.ist)}</b></td><td><b>{eur(S.pot)}</b></td><td><b>{eur(S.plan)}</b></td></tr>
              </tbody></table></div>
              <p className="notiz" style={{ marginTop: 8 }}>Prognose = realisiert plus alle offenen Umsatzprognosen aus Elite Call, auch ohne T3-Datum. Eigengeschäft voller Satz ({ich} ‰), Linien = Differenz zum Satz des Direkten (Position aus der Team-App). Ausgezahlt = nach 20 % Stornoreserve.</p>
            </div>
          );
        })()}
        <h3 className="abschnitt">Restbereich</h3>
        <div className="pkraster">{daten.filter((d) => d.g.rest).map(karte)}</div>
        {daten.some((d) => !d.g.rest) && <><h3 className="abschnitt">Eigene Linien</h3><div className="pkraster">{daten.filter((d) => !d.g.rest).map(karte)}</div></>}
        <p className="sub">Realisiert = AzA laut PraeLux. Ziele = BWS-Ziele aus Elite Call. Akquise: aktuelle Woche aus der Team-App.</p>
      </div>
    );
  }

  if (tab === "akquise") {
    const l = C.akquise[per].filter((a) => sel(a.g)).sort((a, b) => b.eoa - a.eoa), s = summe(l);
    const stufen: [string, number, number | null, number | null][] = [["EOAs", s.eoa, null, null], ["Antworten", s.an, s.eoa, 10], ["Telefonate", s.tel, s.an, 10], ["Termine gelegt", s.ter, s.tel, null], ["T1", s.t1, s.ter, null]];
    const mx = Math.max(1, s.eoa);
    return (
      <div className="ck">{kopf}
        <div className="zeile"><h2>{fName}: {s.eoa.toLocaleString("de-DE")} EOAs {per === "heute" ? "heute" : per === "gestern" ? "gestern" : per === "woche" ? "diese Woche" : per === "d30" ? "in 30 Tagen" : "diesen Monat"}</h2>
          <div className="seg">{[["heute", "Heute"], ["gestern", "Gestern"], ["woche", "Woche"], ["monat", "Monat"]].map(([k, t]) => <Link key={k} href={href({ per: k })} className={per === k ? "an" : ""}>{t}</Link>)}</div></div>
        <div className="zwei">
          <div className="karte"><div className="kt"><Icon d={PFEIL} />Akquise-Trichter</div><div className="trichter">
            {stufen.map(([n, v, vor, std]) => { const q = vor ? (v / vor) * 100 : null; return (
              <div key={n} className="tz"><span>{n}</span><div className="balken"><i style={{ width: `${Math.max(v ? 1.5 : 0, (v / mx) * 100)}%` }} /></div><b>{v.toLocaleString("de-DE")}</b>
                <span>{q !== null && <span className={`pill ${std ? (q >= std ? "ok" : "schlecht") : "neutral"}`}>{Math.round(q)} %{std ? ` / ${std}` : ""}</span>}</span></div>); })}
          </div></div>
          <div className="karte"><div className="kt"><Icon d={LEUTE} />Termine aus der Akquise</div><div className="raster">
            <div className="kachel"><div className="lab">IG gelegt</div><div className="gross">{s.ig}</div></div>
            <div className="kachel"><div className="lab">T1 gelegt</div><div className="gross">{s.t1}</div></div>
            <div className="kachel"><div className="lab">Akquise-Std.</div><div className="gross">{zahl(s.h)}</div></div>
            <div className="kachel"><div className="lab">Aktiv</div><div className="gross">{l.filter((a) => a.eoa > 0).length}/{l.length}</div></div>
          </div></div>
        </div>
        <div className="tab"><table><thead><tr><th>Partner</th><th>Linie</th><th>EOAs</th><th>Antw.</th><th>Quote</th><th>Telef.</th><th>Termine</th><th>T1</th><th>IG</th><th>Std.</th></tr></thead><tbody>
          {l.map((a) => <tr key={a.id}><td>{a.n}</td><td>{gName(a.g)}</td><td>{a.eoa.toLocaleString("de-DE")}</td><td>{a.an}</td>
            <td>{a.eoa ? <span className={`pill ${a.an / a.eoa >= 0.1 ? "ok" : "schlecht"}`}>{Math.round((a.an / a.eoa) * 100)} %</span> : "–"}</td><td>{a.tel}</td><td>{a.ter}</td><td>{a.t1}</td><td>{a.ig}</td><td>{zahl(a.h)}</td></tr>)}
        </tbody></table></div>
        <p className="sub">Woche ab {kurz(wochenStart(C.heute))}. Standard: 10 % Antworten je EOA, 10 % Telefonate je Antwort.</p>
      </div>
    );
  }

  if (tab === "verlauf") {
    const n = C.akquise.d30.filter((a) => sel(a.g)).length;
    const tage: string[] = []; for (let i = 29; i >= 0; i--) tage.push(plus(C.heute, -i));
    const reihe = (k: "eoa" | "h" | "ter") => tage.map((d) => C.tage.filter((t) => t.d === d && sel(t.g)).reduce((s, t) => s + t[k], 0));
    const diagramm = (titel: string, icon: string, werte: number[], soll: number | null, fmt: (v: number) => string) => {
      const arbeit = werte.filter((_, i) => new Date(tage[i] + "T12:00:00Z").getUTCDay() !== 0 && tage[i] < C.heute);
      const schnitt = arbeit.length ? arbeit.reduce((a, b) => a + b, 0) / arbeit.length : 0;
      const top = Math.max(1, soll ?? 0, ...werte) * 1.08;
      const w7 = werte.slice(-8, -1).reduce((a, b) => a + b, 0) / 7, v7 = werte.slice(-15, -8).reduce((a, b) => a + b, 0) / 7;
      return (
        <div className="karte dg">
          <div className="kt"><Icon d={icon} />{titel}</div>
          <div className="dg-kopf">
            <div><div className="lab">Ø pro Arbeitstag</div><div className="mittel">{fmt(schnitt)}</div></div>
            <div><div className="lab">Gestern</div><div className="mittel">{fmt(werte[28])}</div></div>
            <div><div className="lab">Heute</div><div className="mittel">{fmt(werte[29])}</div></div>
            <div><div className="lab">7 Tage zur Vorwoche</div><div className="mittel" style={{ color: v7 ? (w7 >= v7 ? "var(--ok)" : "var(--bad)") : undefined }}>{v7 ? `${w7 >= v7 ? "+" : ""}${Math.round(((w7 - v7) / v7) * 100)} %` : "–"}</div></div>
          </div>
          <div className="dg-flaeche">
            {soll !== null && <div className="dg-soll" style={{ bottom: `${(soll / top) * 100}%` }}><span>Standard {fmt(soll)}</span></div>}
            {werte.map((v, i) => {
              const d = tage[i], so = new Date(d + "T12:00:00Z").getUTCDay() === 0;
              return <div key={d} className={`dg-bar ${so ? "so" : ""} ${d === C.heute ? "heute" : ""}`} title={`${wt(d)} ${kurz(d)}: ${fmt(v)}`}><i style={{ height: `${(v / top) * 100}%`, background: soll !== null && v >= soll ? "var(--ok)" : undefined }} /></div>;
            })}
          </div>
          <div className="dg-achse">{tage.map((d, i) => <span key={d}>{new Date(d + "T12:00:00Z").getUTCDay() === 1 || i === 29 ? kurz(d) : ""}</span>)}</div>
        </div>
      );
    };
    const ganz = (v: number) => Math.round(v).toLocaleString("de-DE");
    return (
      <div className="ck">{kopf}
        <h2>{fName}: Akquise pro Tag, letzte 30 Tage</h2>
        <p className="sub">{n} aktive Partner in der Auswahl. Linie = Standard für alle zusammen (100 Nachrichten bzw. 2 Std. je Partner und Tag). Grüner Balken = Standard erreicht, Sonntage blass.</p>
        {diagramm("Nachrichten (EOAs)", PFEIL, reihe("eoa"), n ? 100 * n : null, ganz)}
        <div className="zwei">
          {diagramm("Akquise-Stunden", KAL, reihe("h"), n ? 2 * n : null, (v) => zahl(v))}
          {diagramm("Termine gelegt", LEUTE, reihe("ter"), null, ganz)}
        </div>
        <p className="sub">Aus der Team-App. Fährst du mit der Maus über einen Balken, siehst du Tag und Wert.</p>
      </div>
    );
  }

  if (tab === "statistik") {
    const zr = per === "heute" || per === "gestern" ? "woche" : per;
    const ZNAME = { woche: "Woche", monat: "Monat", d30: "30 Tage" } as const;
    const tageIn = (z: "woche" | "monat" | "d30") => { // Arbeitstage (ohne Sonntag) bis heute
      const von = z === "woche" ? wochenStart(C.heute) : z === "monat" ? C.heute.slice(0, 8) + "01" : plus(C.heute, -29);
      let n = 0; for (let d = von; d <= C.heute; d = plus(d, 1)) if (new Date(d + "T12:00:00Z").getUTCDay() !== 0) n++; return Math.max(1, n);
    };
    const sum = (l: Akq[]) => l.reduce((s, a) => ({ eoa: s.eoa + a.eoa, an: s.an + a.an, tel: s.tel + a.tel, t1: s.t1 + a.t1, t2: s.t2 + a.t2, t3: s.t3 + a.t3, ig: s.ig + a.ig, owe: s.owe + a.owe, swe: s.swe + a.swe, h: s.h + a.h }),
      { eoa: 0, an: 0, tel: 0, t1: 0, t2: 0, t3: 0, ig: 0, owe: 0, swe: 0, h: 0 });
    const q = (a: number, b: number) => (b ? (a / b) * 100 : null);
    const ps = (v: number | null) => (v === null ? "–" : `${zahl(v)} %`);
    const kennz = (z: "woche" | "monat" | "d30") => {
      const l = C.akquise[z].filter((a) => sel(a.g)), s = sum(l), tg = tageIn(z), n = Math.max(1, l.length);
      return { l, s, tg, n, nt: s.eoa / n / tg, ht: s.h / n / tg, na: q(s.an, s.eoa), at: q(s.tel, s.an) };
    };
    const K = kennz(zr), alle = { woche: kennz("woche"), monat: kennz("monat"), d30: kennz("d30") };
    const STD = [["Nachrichten je Partner/Tag", 100, "nt", ""], ["Akquise-Std. je Partner/Tag", 2, "ht", ""], ["Nachricht → Antwort", 10, "na", " %"], ["Antwort → Telefonat", 10, "at", " %"]] as const;
    const partner = K.l.map((a) => {
      const w = { nt: a.eoa / K.tg, ht: a.h / K.tg, na: q(a.an, a.eoa), at: q(a.tel, a.an) };
      const ok = [w.nt >= 100, w.ht >= 2, (w.na ?? 0) >= 10, (w.at ?? 0) >= 10];
      return { a, w, ok, n: ok.filter(Boolean).length };
    }).sort((x, y) => y.n - x.n || y.a.eoa - x.a.eoa);
    const kette = (st: [string, number][]) => (
      <div className="kette">{st.map(([n, v], i) => (
        <span key={n} style={{ display: "contents" }}>
          {i > 0 && <span className="pf"><b>{ps(q(v, st[i - 1][1]))}</b>→</span>}
          <span className="st"><b>{v.toLocaleString("de-DE")}</b><span>{n}</span></span>
        </span>))}</div>
    );
    const W = alle.d30, sW = W.s;
    const ist = { partner: W.l.filter((a) => a.eoa > 0).length || W.n, nachr: Math.round(W.nt * 10) / 10, std: Math.round(W.ht * 100) / 100, tage: 30,
      antw: Math.round((q(sW.an, sW.eoa) ?? 0) * 100) / 100, tel: Math.round((q(sW.tel, sW.an) ?? 0) * 100) / 100, t1: Math.round((q(sW.t1, sW.tel) ?? 0) * 100) / 100, bwsT1: 25000, storno: 0, satz: 3.56 };
    const reihen: [string, (k: ReturnType<typeof kennz>) => string][] = [
      ["Telefonat → T1 (Mandant)", (k) => ps(q(k.s.t1, k.s.tel))], ["T1 → T2", (k) => ps(q(k.s.t2, k.s.t1))], ["T2 → T3", (k) => ps(q(k.s.t3, k.s.t2))],
      ["Telefonat → IG (Partner)", (k) => ps(q(k.s.ig, k.s.tel))], ["IG → OWE", (k) => ps(q(k.s.owe, k.s.ig))], ["OWE → SWE", (k) => ps(q(k.s.swe, k.s.owe))]];
    return (
      <div className="ck">{kopf}
        <div className="zeile"><h2>{fName}: {partner.filter((p) => p.n === 4).length} von {partner.length} Partnern erfüllen alle 4 Standards</h2>
          <div className="seg">{(["woche", "monat", "d30"] as const).map((k) => <Link key={k} href={href({ per: k })} className={zr === k ? "an" : ""}>{ZNAME[k]}</Link>)}</div></div>
        <div className="std4">{STD.map(([l, soll, k, u]) => {
          const v = K[k] as number | null, gut = v !== null && v >= soll;
          return (<div key={k} className="kachel"><div className="lab">{l}</div><div className="gross" style={{ color: v === null ? undefined : gut ? "var(--ok)" : "var(--bad)" }}>{v === null ? "–" : zahl(v)}{u}<small>/ {soll}{u}</small></div>
            <div className="meter" style={{ marginTop: 8 }}><i style={{ left: 0, width: `${Math.min(100, ((v ?? 0) / soll) * 100)}%`, background: gut ? "var(--ok)" : "var(--r)" }} /></div></div>);
        })}</div>
        <div className="zwei">
          <div className="karte"><div className="kt"><Icon d={PFEIL} />Akquise-Trichter · {ZNAME[zr]}</div>
            {kette([["EOAs", K.s.eoa], ["Antworten", K.s.an], ["Telefonate", K.s.tel]])}
            <div className="kette-lab">Mandant</div>{kette([["Telefonate", K.s.tel], ["T1", K.s.t1], ["T2", K.s.t2], ["T3", K.s.t3]])}
            <div className="kette-lab">Partner</div>{kette([["Telefonate", K.s.tel], ["IG", K.s.ig], ["OWE", K.s.owe], ["SWE", K.s.swe]])}
            <p className="notiz" style={{ marginTop: 10 }}>{K.s.an ? `${Math.round(K.s.eoa / Math.max(1, K.s.t1 + K.s.ig)).toLocaleString("de-DE")} EOAs je T1 oder IG` : ""}</p>
          </div>
          <div className="karte"><div className="kt"><Icon d={POKAL} />Team gegen Standard</div>
            <div className="tab" style={{ border: 0, background: "none" }}><table><thead><tr><th>Kennzahl</th><th>Std.</th><th>Woche</th><th>Monat</th><th>30 T.</th></tr></thead><tbody>
              {STD.map(([l, soll, k, u]) => <tr key={k}><td>{l}</td><td>{soll}{u}</td>{(["woche", "monat", "d30"] as const).map((z) => { const v = alle[z][k] as number | null; return <td key={z} className={v === null ? "" : v >= soll ? "gut" : "mau"}>{v === null ? "–" : zahl(v) + u}</td>; })}</tr>)}
              {reihen.map(([l, f]) => <tr key={l}><td>{l}</td><td>–</td>{(["woche", "monat", "d30"] as const).map((z) => <td key={z}>{f(alle[z])}</td>)}</tr>)}
            </tbody></table></div>
          </div>
        </div>
        <div className="tab"><table><thead><tr><th>Partner</th><th>Erfüllt</th><th>Nachr./Tag (100)</th><th>Std./Tag (2)</th><th>Nachr.→Antw. (10 %)</th><th>Antw.→Tel. (10 %)</th><th>T1</th><th>IG</th></tr></thead><tbody>
          {partner.map(({ a, w, ok, n }) => <tr key={a.id}><td>{a.n}</td><td><span className={`pill ${n === 4 ? "ok" : n >= 2 ? "neutral" : "schlecht"}`}>{n}/4</span></td>
            <td className={ok[0] ? "gut" : "mau"}>{zahl(w.nt)}</td><td className={ok[1] ? "gut" : "mau"}>{zahl(w.ht)}</td><td className={ok[2] ? "gut" : "mau"}>{ps(w.na)}</td><td className={ok[3] ? "gut" : "mau"}>{ps(w.at)}</td><td>{a.t1}</td><td>{a.ig}</td></tr>)}
          <tr><td><b>Ø Team ({K.l.length})</b></td><td></td><td>{zahl(K.nt)}</td><td>{zahl(K.ht)}</td><td>{ps(K.na)}</td><td>{ps(K.at)}</td><td>{K.s.t1}</td><td>{K.s.ig}</td></tr>
        </tbody></table></div>
        <p className="sub">Aus der Team-App. Je Tag = geteilt durch {K.tg} Arbeitstage ({ZNAME[zr]}, ohne Sonntage). Telefonat = Telefonat/Treffen terminiert.</p>
        <Zukunftsrechner key={`${f}-${C.heute}`} ist={ist} />
      </div>
    );
  }

  if (tab === "termine") {
    const fen = fenster(C.heute), w = fen.find((x) => x.id === sp.win) ?? fen.find((x) => x.id === "7")!;
    const art = sp.art === "mandanten" || sp.art === "partner" ? sp.art : "alle";
    const ev: { d: string; ty: string; n: string; fk: string; tg: string; p: number; m: boolean }[] = [];
    if (art !== "partner") for (const k of R.K) for (const [ty, d] of [["T1", k.t1], ["T2", k.t2], ["T3", k.t3]] as const) if (d && d >= C.heute && d <= w.bis) ev.push({ d, ty, n: k.n, fk: k.fk, tg: k.tg, p: !(k.r > 0) ? k.p : 0, m: true });
    if (art !== "mandanten") for (const p of R.P) for (const [ty, d] of [["IG", p.ig], ["KS", p.ks], ["EE", p.ee], ["ONB", p.onb]] as const) if (d && d >= C.heute && d <= w.bis) ev.push({ d, ty, n: p.n, fk: p.fk, tg: p.tg, p: 0, m: false });
    const REIHE = ["T3", "T2", "T1", "ONB", "EE", "KS", "IG"];
    ev.sort((x, y) => x.d.localeCompare(y.d) || REIHE.indexOf(x.ty) - REIHE.indexOf(y.ty) || x.n.localeCompare(y.n));
    const zahl = (t: string) => ev.filter((e) => e.ty === t).length;
    const t3eur = ev.filter((e) => e.ty === "T3").reduce((s, e) => s + e.p, 0);
    const relativ = (d: string) => d === C.heute ? "Heute" : d === plus(C.heute, 1) ? "Morgen" : wt(d);
    const spalte = (titel: string, icon: string, liste: typeof ev, typen: string[]) => {
      const tage = [...new Set(liste.map((e) => e.d))];
      return (
        <div className="karte ag">
          <div className="kt"><Icon d={icon} />{titel}<span className="ag-n">{liste.length}</span></div>
          <div className="ag-typen">{typen.map((t) => <span key={t} className={zahl(t) ? "" : "null"}>{t} <b>{zahl(t)}</b></span>)}</div>
          {tage.length === 0 && <p className="notiz" style={{ padding: "10px 0" }}>Keine Termine im Zeitraum.</p>}
          {tage.map((d) => (
            <div key={d} className="ag-tag">
              <div className="ag-datum"><b>{relativ(d)}</b> {kurz(d)}</div>
              {liste.filter((e) => e.d === d).map((e, i) => (
                <div key={i} className="ag-zeile">
                  <span className={`typ ${e.m ? "" : "partner"}`}>{e.ty}</span>
                  <div className="ag-name"><b>{e.n}</b>{e.tg && <small>über {e.tg}</small>}</div>
                  <div className="tg-eur">{e.ty === "T3" && e.p ? keur(e.p) : ""}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      );
    };
    return (
      <div className="ck">{kopf}
        <h2>{ev.length} Termine bis {wt(w.bis)} {kurz(w.bis)}{t3eur > 0 && <span className="h2-zusatz"> · {keur(t3eur)} in den T3</span>}</h2>
        <div className="filterzeile">
          <div className="seg">{fen.map((x) => <Link key={x.id} href={href({ win: x.id })} className={x.id === w.id ? "an" : ""}>{x.name}</Link>)}</div>
          <div className="seg">{[["alle", "Alle"], ["mandanten", "Mandanten"], ["partner", "Partner"]].map(([k, t]) => <Link key={k} href={href({ art: k === "alle" ? undefined : k })} className={art === k ? "an" : ""}>{t}</Link>)}</div>
        </div>
        <div className={art === "alle" ? "zwei" : ""}>
          {art !== "partner" && spalte("Mandanten", KAL, ev.filter((e) => e.m), ["T1", "T2", "T3"])}
          {art !== "mandanten" && spalte("Partner", LEUTE, ev.filter((e) => !e.m), ["IG", "KS", "EE", "ONB"])}
        </div>
        <p className="sub">Aus Elite Call, nur Termine mit Datum. Euro-Betrag = Prognose im T3.</p>
      </div>
    );
  }

  const me = R.fen.find((x) => x.id === "me")!;
  const rW = R.ziel ? Math.min(100, (R.real / R.ziel) * 100) : 0, fW = R.ziel ? Math.min(100 - rW, (me.summe / R.ziel) * 100) : 0;
  return (
    <div className="ck">{kopf}
      <h2>{fName}: {eur(R.real + me.summe)} bis Monatsende in Sicht</h2>
      <p className="sub">Realisiert im {monatName} plus alle Kunden mit festem T3-Datum und Prognose.</p>
      <div className="zwei">
        <div className="karte"><div className="kt"><Icon d={POKAL} />Umsatz vom Ziel</div>
          <div className="lab">Realisiert im {monatName}</div><div className="gross">{eur(R.real)}</div>
          <div className="notiz">{R.ziel ? `${pct(R.real, R.ziel)} von ${eur(R.ziel)}` : "kein Monatsziel in Elite Call"} · {R.anz.abs} {R.vertr ? "Kundenprozesse" : "Abschlüsse"}</div>
          <div className="notiz">{R.vertr ? `AzA laut PraeLux · Stand ${new Date(C.aza!.stand).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} Uhr` : "laut Elite Call (PraeLux noch nicht verbunden)"}</div>
          <div className="meter"><i style={{ left: 0, width: `${rW}%`, background: "var(--r)" }} /><i style={{ left: `${rW}%`, width: `${fW}%`, background: "rgba(224,68,58,.38)" }} /></div>
          <p className="notiz">rot realisiert · hell fixiert bis Monatsende</p>
          <div className="mini">
            <div><div className="lab">Fixiert bis Monatsende</div><div className="mittel">{keur(me.summe)}</div></div>
            <div><div className="lab">Erwartet</div><div className="mittel">{R.ziel ? pct(R.real + me.summe, R.ziel) : keur(R.real + me.summe)}</div></div>
            <div><div className="lab">Offene Prognose</div><div className="mittel">{keur(R.offen)}</div></div>
          </div>
        </div>
        <div className="karte"><div className="kt"><Icon d={KAL} />Fixierter Umsatz ab heute</div>
          <div className="zs">
            <div className="zs-r ist">
              <div className="t">Ist realisiert<small>AzA bis jetzt</small></div>
              <div className="s">{eur(R.real)}</div>
              <div className="p">{R.ziel ? pct(R.real, R.ziel) : ""}</div>
            </div>
            {R.fen.map((w) => (
            <div key={w.id} className="zs-r">
              <div className="t">{w.name}<small>{wt(w.bis)} {kurz(w.bis)}</small></div>
              <div className="s">{eur(R.real + w.summe)}</div>
              <div className="p">{R.ziel ? pct(R.real + w.summe, R.ziel) : ""}</div>
            </div>
          ))}</div>
          <p className="notiz" style={{ marginTop: 6 }}>Betrag = schon realisiert plus fest terminierte T3 bis zum Tag. Prozent vom Monatsziel.</p>
        </div>
      </div>
      {R.ueber.length > 0 && <div className="warn"><b>{R.ueber.length} T3 in der Vergangenheit ohne realisierten Umsatz</b> ({eur(R.ueber.reduce((s, k) => s + k.p, 0))} Prognose): {R.ueber.map((k) => `${k.n} ${kurz(k.t3)}`).join(", ")}. Weder in Elite Call realisiert noch als AzA in PraeLux.</div>}
      <div className="zwei">
        <div className="karte"><div className="kt"><Icon d={KAL} />Mandantenprozess im {monatName}</div>
          <div className="raster">{([["T1", R.anz.t1, R.umsatz.t1, "Prognose"], ["T2", R.anz.t2, R.umsatz.t2, "Prognose"], ["T3", R.anz.t3, R.umsatz.t3, "Prognose"], [R.vertr ? "AzA" : "Abschlüsse", R.anz.abs, R.umsatz.abs, R.vertr ? "laut PraeLux" : "realisiert"]] as const)
            .map(([l, v, e, was]) => <div key={l} className="kachel"><div className="lab">{l}</div><div className="gross">{v}</div><div className="mittel" style={{ fontSize: 16, marginTop: 4 }}>{keur(e)}</div><div className="notiz">{was}</div></div>)}</div>
        </div>
        <div className="karte"><div className="kt"><Icon d={LEUTE} />Partnerprozess im {monatName}</div>
          <div className="raster">{([["IG", R.anz.ig], ["KS", R.anz.ks], ["EE", R.anz.ee], ["ONB", R.anz.onb], ["Potenziale gesamt", R.anz.pot], ["EGV gesamt", R.anz.egv]] as const)
            .map(([l, v]) => <div key={l} className="kachel"><div className="lab">{l}</div><div className="gross">{v}</div></div>)}</div>
        </div>
      </div>
    </div>
  );
}

export default function Seite(props: PageProps<"/">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 pb-10 pt-[max(1rem,env(safe-area-inset-top))] lg:px-8 lg:py-8">
      <Suspense fallback={<Skelett />}><Inhalt searchParams={props.searchParams as Promise<Such>} /></Suspense>
      <form action={abmelden} className="pt-6 text-center"><button className="text-sm text-muted underline">Abmelden</button></form>
    </main>
  );
}

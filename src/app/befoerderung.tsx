"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LEER, erfuellt, leereListe, liesPraelux, noetig, quote, rechne, restZeile, wert, type Abr, type Fund, type Plan, type Stand } from "@/lib/befoerderung";
import { liesBilder } from "@/lib/bildlesen";

// Reiter „Beförderung“. Die Zahlen liegen nur in diesem Browser (localStorage), nicht auf dem Server und nie im Repo.
const ORT = "cockpit-befoerderung-v1";
let roh: string | null = null, stand: Stand = LEER;
const hoerer = new Set<() => void>();
function lies(): Stand {
  let r: string | null = null;
  try { r = localStorage.getItem(ORT); } catch { return stand; }
  if (r !== roh) { roh = r; try { stand = r ? { ...LEER, ...(JSON.parse(r) as Partial<Stand>) } : LEER; } catch { stand = LEER; } }
  return stand;
}
function schreib(s: Stand) {
  stand = s; roh = JSON.stringify(s);
  try { localStorage.setItem(ORT, roh); } catch { /* privates Fenster: gilt dann nur bis zum Schließen */ }
  hoerer.forEach((f) => f());
}
function abo(f: () => void) { hoerer.add(f); window.addEventListener("storage", f); return () => { hoerer.delete(f); window.removeEventListener("storage", f); }; }

const b = (v: number | null | undefined) => (v == null ? "–" : Math.round(v).toLocaleString("de-DE"));
const p1 = (v: number | null) => (v == null ? "–" : `${v.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`);
const tag = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
const kurz = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}.`;
const farbe = (ok: boolean | null) => (ok == null ? "" : ok ? "gut" : "mau");

// Zahlenfeld: rechnet schon beim Tippen, formatiert beim Verlassen. Leer = nicht gesetzt.
function Zahl({ wert: v, setze, leer = "0", name, minus = false, komma = false }: { wert?: number; setze: (v: number | undefined) => void; leer?: string; name: string; minus?: boolean; komma?: boolean }) {
  const [t, setT] = useState<string | null>(null);
  const tippe = (x: string) => {
    setT(x);
    const n = parseFloat(x.replace(/[^\d,]/g, "").replace(",", "."));
    setze(isNaN(n) ? undefined : (komma ? n : Math.round(n)) * (minus && /^\s*[-−–]/.test(x) ? -1 : 1));
  };
  return <input aria-label={name} inputMode={komma ? "decimal" : "numeric"} placeholder={leer} value={t ?? (v == null ? "" : v.toLocaleString("de-DE"))}
    onFocus={(e) => e.target.select()} onChange={(e) => tippe(e.target.value)} onBlur={() => setT(null)} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />;
}
const Feld = ({ l, h, u, children }: { l: string; h?: string; u?: string; children: React.ReactNode }) => <label><span>{l}</span><span className="zr-ein">{children}{u && <em>{u}</em>}</span>{h && <small>{h}</small>}</label>;

// Abrechnungen hinzufügen: Screenshot einfügen (⌘V), ablegen oder auswählen; kopierter Text geht auch
function Hinzufuegen({ S, fertig }: { S: Stand; fertig: () => void }) {
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState("");
  const [fund, setFund] = useState<Fund | null>(null);
  const [hand, setHand] = useState<Record<string, { neu?: number; st?: number }>>({});
  const [stark, setStark] = useState(false);
  const datei = useRef<HTMLInputElement>(null);

  const zeige = (f: Fund) => { if (f.zeilen.length || f.unklar.length) { setFund(f); setHand({}); } else setFehler("Keine Abrechnungen gefunden. Auf dem Screenshot müssen Datum, storniert, BWS neu und BWS zu sehen sein."); };
  const bilder = async (l: Blob[]) => {
    if (!l.length) return;
    setFehler(""); setFund(null); setLaeuft(true);
    try { zeige(await liesBilder(l)); } catch { setFehler("Das Bild konnte nicht gelesen werden. Versuch es noch einmal oder kopiere die Tabelle als Text."); } finally { setLaeuft(false); }
  };
  const nimm = useRef({ bilder, zeige });
  useEffect(() => { nimm.current = { bilder, zeige }; });
  useEffect(() => {
    const f = (e: ClipboardEvent) => {
      const l = [...(e.clipboardData?.files ?? [])].filter((x) => x.type.startsWith("image/")), t = e.clipboardData?.getData("text") ?? "";
      if (l.length) { e.preventDefault(); nimm.current.bilder(l); }
      else if (/\d{2}\.\d{2}\.20\d{2}/.test(t)) { e.preventDefault(); nimm.current.zeige(liesPraelux(t)); }
    };
    window.addEventListener("paste", f); return () => window.removeEventListener("paste", f);
  }, []);

  if (fund) {
    const alle: Abr[] = [...fund.zeilen, ...fund.unklar.filter((d) => hand[d]?.neu != null).map((d) => ({ d, neu: hand[d].neu!, st: hand[d].st ?? 0 }))].sort((x, y) => x.d.localeCompare(y.d));
    const neu = alle.reduce((a, x) => a + x.neu, 0), st = alle.reduce((a, x) => a + x.st, 0), passt = fund.summe ? fund.summe.neu === neu && fund.summe.st === st : null;
    const bekannt = new Map(S.liste.map((x) => [x.d, x])), fremd = stark ? alle.filter((x) => !bekannt.has(x.d)) : [];
    const uebernehmen = () => {
      const plan = { ...S.plan };
      alle.forEach((x) => {
        const alt = bekannt.get(x.d);
        if (stark) { if (alt) bekannt.set(x.d, { ...alt, rest: undefined, stark: { neu: x.neu, st: x.st } }); }
        else { bekannt.set(x.d, { ...alt, ...x, rest: alt?.rest ?? plan[x.d]?.rest }); delete plan[x.d]; }
      });
      schreib({ ...S, liste: [...bekannt.values()].sort((x, y) => x.d.localeCompare(y.d)), plan }); fertig();
    };
    return (
      <div className="karte bf-fund">
        <div className="kt" style={{ margin: 0 }}>{alle.length === 1 ? "1 Abrechnung erkannt" : `${alle.length} Abrechnungen erkannt`}</div>
        <div className="bf-liste">{alle.filter((x) => !fund.unklar.includes(x.d)).map((x) => <div key={x.d}><b>{tag(x.d)}</b><span>{b(x.neu)} neu</span><span>{b(x.st)} storniert</span></div>)}
          {fund.unklar.map((d) => <div key={d} className="offen"><b>{tag(d)}</b><Zahl name={`BWS neu ${tag(d)}`} leer="BWS neu" wert={hand[d]?.neu} setze={(v) => setHand({ ...hand, [d]: { ...hand[d], neu: v } })} /><Zahl name={`storniert ${tag(d)}`} leer="storniert" wert={hand[d]?.st} setze={(v) => setHand({ ...hand, [d]: { ...hand[d], st: v } })} /></div>)}</div>
        {fund.unklar.length > 0 && <p className="notiz mau">Nicht sicher lesbar: Trag die offenen Zeilen von Hand ein, sonst bleiben sie weg.</p>}
        <p className="notiz">Zusammen {b(neu)} neu, {b(st)} storniert. {passt ? <b className="gut">Stimmt mit „Gesamt“ in PraeLux überein.</b> : passt === false ? <b className="mau">In PraeLux steht bei „Gesamt“ {b(fund.summe!.neu)} neu, {b(fund.summe!.st)} storniert. Bitte prüfen.</b> : "Jede Zeile ist gegengerechnet (neu minus storniert = BWS)."}</p>
        {S.liste.length > 0 && <div className="zeile" style={{ justifyContent: "flex-start" }}><span className="notiz" style={{ margin: 0 }}>Gehört zu</span><div className="seg"><button type="button" className={stark ? "" : "an"} onClick={() => setStark(false)}>gesamte Struktur</button><button type="button" className={stark ? "an" : ""} onClick={() => setStark(true)}>stärkste Struktur</button></div></div>}
        {stark && <p className="notiz">Daraus wird dein Restbereich berechnet: gesamt minus stärkste Struktur.{fremd.length > 0 && ` Ohne Gegenstück in der Gesamtstruktur und deshalb nicht übernommen: ${fremd.map((x) => tag(x.d)).join(", ")}.`}</p>}
        <div className="chips"><button type="button" className="neu-knopf haupt" disabled={!alle.length} onClick={uebernehmen}>Übernehmen</button><button type="button" className="neu-knopf" onClick={() => setFund(null)}>Verwerfen</button></div>
      </div>
    );
  }
  return (
    <div className="karte bf-ablage" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); bilder([...e.dataTransfer.files].filter((x) => x.type.startsWith("image/"))); }}>
      <input ref={datei} id="bf-datei" type="file" accept="image/*" multiple hidden onChange={(e) => { bilder([...(e.target.files ?? [])]); e.target.value = ""; }} />
      {laeuft ? <b>Screenshot wird gelesen …</b> : <>
        <b>Screenshot aus PraeLux hinzufügen</b>
        <p className="notiz">VP Statistik öffnen, mit ⌃⌘⇧4 die Tabelle ausschneiden und hier ⌘V drücken. Reinziehen oder auswählen geht auch. Eine einzelne neue Abrechnung reicht auch.</p>
        <button type="button" className="neu-knopf haupt" onClick={() => datei.current?.click()}>Bild auswählen</button></>}
      {fehler && <p className="notiz mau">{fehler}</p>}
      <p className="notiz">Das Bild wird auf deinem Gerät gelesen und nicht hochgeladen.</p>
    </div>
  );
}

const Auf = ({ titel, sub, offen, children }: { titel: string; sub: string; offen?: boolean; children: React.ReactNode }) => <details className="karte bf-auf" open={offen}><summary><b>{titel}</b><span>{sub}</span></summary>{children}</details>;

export function Befoerderung({ heute }: { heute: string }) {
  const S = useSyncExternalStore<Stand | null>(abo, lies, () => null);
  const [ov, setOv] = useState<{ neu?: number; st?: number }>({}); // überschriebene Ausgangswerte, gelten bis zum Wechsel des Stichtags
  const [ein, setEin] = useState(false);
  const [alles, setAlles] = useState(false); // Planungstabelle mit allen Spalten
  if (!S) return <div className="karte"><p className="notiz">Lädt …</p></div>;
  const R = rechne(S), { z, ist, jetzt, zukunft, ziel } = R;
  const fertig = () => { setEin(false); setOv({}); };

  if (!ziel) return <><Hinzufuegen S={S} fertig={fertig} /><p className="notiz" style={{ textAlign: "center" }}>Lieber von Hand? <button type="button" className="bf-link" onClick={() => schreib({ ...S, liste: leereListe(heute) })}>Leere Tabelle anlegen</button></p></>;

  const setze = (n: Partial<Stand>) => schreib({ ...S, ...n });
  const setzeListe = (d: string, n: Partial<Abr>) => setze({ liste: S.liste.map((x) => (x.d === d ? { ...x, ...n } : x)) });
  const setzePlan = (d: string, n: Plan) => setze({ plan: { ...S.plan, [d]: { ...S.plan[d], ...n } } });
  const waehle = (d: string) => { setOv({}); setze({ stichtag: d }); };
  const ok = erfuellt(jetzt, z, S.art), w = wert(jetzt, S.art);

  const A = { neu: ov.neu ?? ziel.basis.neu, st: ov.st ?? ziel.basis.st, rest: ziel.basis.rest }, N = noetig(A, z, S.art, R.s), k = ziel.k;
  const offen = S.offen ?? 0, geht = N.x !== Infinity, X = geht ? Math.max(0, N.x - offen) : 0, XR = N.rest == null || N.rest === Infinity ? null : Math.max(0, N.rest - (S.offenRest ?? 0));
  const schnitt = jetzt.neu / ist.length;
  const warum = N.grund === "quote" ? `Vor allem wegen der Stornoquote: Für die ${b(z.ges)} allein würden ${b(Math.max(0, N.ges - offen) / k)} reichen.` : N.grund === "rest" ? "Der Restbereich gibt den Ausschlag." : "Die Stornoquote passt dann, es geht nur noch um die BWS.";

  const geplant = zukunft.some((x) => x.zeile.neu || x.zeile.st);
  const punkte = [{ d: "", f: jetzt }, ...zukunft].map((x) => ({ d: x.d, q: quote(x.f) })), mx = Math.max(z.quote * 1.5, ...punkte.map((x) => x.q ?? 0)) * 1.05;
  const fuelle = (art: "noetig" | "schnitt") => {
    const plan: Record<string, Plan> = {}, n = ziel.noetig, f = S.art === "netto" ? 1 - R.s : 1;
    zukunft.forEach((x) => {
      if (art === "schnitt") plan[x.d] = { neu: Math.round(schnitt) };
      else if (x.k <= k) plan[x.d] = { neu: Math.ceil(n.x / k), st: Math.floor((n.x / k) * R.s), ...(n.rest ? { rest: Math.ceil((n.rest * f) / k) } : {}) };
    });
    setze({ plan });
  };
  const letzte = ist.at(-1)!;
  const weg = () => { setOv({}); setze({ liste: S.liste.filter((y) => y.d !== letzte.d) }); };
  const stand = (l: string, v: string, gut: boolean | null, t: string, anteil?: number) => <div className="karte"><div className="lab">{l}</div><div className={`gross ${farbe(gut)}`}>{v}</div>
    {anteil != null && <div className="meter"><i style={{ left: 0, width: `${Math.max(0, Math.min(100, anteil * 100))}%`, background: anteil >= 1 ? "var(--ok)" : "var(--r)" }} /></div>}<div className="notiz" style={{ marginTop: 8 }}>{t}</div></div>;

  return (
    <>
      <div className="zeile"><p className="sub">Stand {tag(letzte.d)}, letzte {ist.length} Abrechnungen</p>
        <button type="button" className="neu-knopf haupt" onClick={() => setEin(!ein)}>{ein ? "Schließen" : "+ Abrechnung per Screenshot"}</button></div>
      {ein && <Hinzufuegen S={S} fertig={fertig} />}

      <div className="raster drei">
        {stand("BWS gesamt", b(w), ok.ges, ok.ges ? `Ziel ${b(z.ges)} erreicht` : `${b(z.ges - w)} fehlen bis ${b(z.ges)}`, w / z.ges)}
        {R.restJe
          ? stand("Restbereich", b(jetzt.rest), ok.rest, ok.rest ? `Ziel ${b(z.rest)} erreicht` : `${b(z.rest - (jetzt.rest ?? 0))} fehlen bis ${b(z.rest)}`, (jetzt.rest ?? 0) / z.rest)
          : <div className="karte"><div className="lab">Restbereich</div>
            {/* Feld bleibt immer stehen, sonst verschwindet es beim Tippen */}
            <div className={`zr-ein bf-rest ${farbe(ok.rest)}`}><Zahl name="Restbereich bereits" minus leer="Stand eintragen" wert={S.restStand} setze={(v) => setze({ restStand: v })} /></div>
            {jetzt.rest != null && <div className="meter"><i style={{ left: 0, width: `${Math.max(0, Math.min(100, (jetzt.rest / z.rest) * 100))}%`, background: ok.rest ? "var(--ok)" : "var(--r)" }} /></div>}
            <div className="notiz" style={{ marginTop: 8 }}>{jetzt.rest == null ? "oder Screenshot der stärksten Struktur hinzufügen" : ok.rest ? `Ziel ${b(z.rest)} erreicht` : `${b(z.rest - jetzt.rest)} fehlen bis ${b(z.rest)}`}</div></div>}
        {stand("Stornoquote", p1(quote(jetzt)), ok.quote, `höchstens ${z.quote} % erlaubt`)}
      </div>
      {R.restFehlt.length > 0 && <div className="warn">Für {R.restFehlt.map(kurz).join(", ")} fehlt der Restbereich, dort wird 0 gerechnet. Screenshot der stärksten Struktur hinzufügen.</div>}

      <div className="karte bf-haupt">
        <div className="bf-satz">Für die Beförderung am <span className="zr-ein"><select id="bf-stichtag" aria-label="Stichtag" value={ziel.d} onChange={(e) => waehle(e.target.value)}>{zukunft.map((x) => <option key={x.d} value={x.d}>{tag(x.d)}</option>)}</select></span> bei <span className="zr-ein kurz"><Zahl name="Storno im Neugeschäft" komma wert={S.stq} setze={(v) => setze({ stq: Math.min(100, v ?? 0) })} /><em>%</em></span> Storno brauchst du</div>
        {geht ? <>
          <div className="bf-x"><b id="bf-x">{b(X / k)}</b><span>BWS neu je Abrechnung</span></div>
          <p>{X > 0 ? <>Das sind {b(X)} in {k} {k === 1 ? "Abrechnung" : "Abrechnungen"}{XR != null && <>, davon {b(XR)} im Restbereich</>}. {warum}</> : "Alles erfüllt, du brauchst nichts mehr."}</p>
          <p className="notiz">Dein Schnitt bisher: {b(schnitt)} je Abrechnung.{ziel.d === R.leicht?.d && " An diesem Termin brauchst du je Abrechnung am wenigsten."}{XR == null && " Restbereich noch nicht eingerechnet."}</p>
        </> : <p><b className="mau">So nicht erreichbar.</b> Bei {p1(S.stq)} Storno im neuen Geschäft kommst du nicht auf {z.quote} %.</p>}
      </div>

      <div className="karte">
        <div className="kt" style={{ marginBottom: 2 }}>Stornoquote, wenn alte Abrechnungen rausfallen</div>
        <p className="notiz">{geplant ? "Mit deinem Plan." : "Ohne neues Geschäft."} Antippen wählt den Termin oben.</p>
        <div className="bf-rollen"><div className="bf-balken">
          <div className="dg-soll" style={{ bottom: `${22 + (z.quote / mx) * 150}px` }}><span>{z.quote} %</span></div>
          {punkte.map((x, i) => <button key={x.d || "stand"} type="button" disabled={!i} title={i ? tag(x.d) : "Stand jetzt"} className={x.d === ziel.d ? "an" : ""} onClick={() => waehle(x.d)}>
            <b>{x.q == null ? "–" : Math.round(x.q)}</b><i className={x.q != null && x.q <= z.quote ? "gut" : ""} style={{ height: ((x.q ?? 0) / mx) * 150 }} /><span>{i ? kurz(x.d) : "jetzt"}</span></button>)}
        </div></div>
      </div>

      <Auf titel="Planen" sub="Was passiert, wenn du so viel einreichst?">
        <div className="chips" style={{ margin: "12px 0" }}>
          <button type="button" className="neu-knopf" disabled={ziel.noetig.x === Infinity} onClick={() => fuelle("noetig")}>Nötiges bis {kurz(ziel.d)} eintragen</button>
          <button type="button" className="neu-knopf" onClick={() => fuelle("schnitt")}>Mein Schnitt</button>
          <button type="button" className="neu-knopf" onClick={() => setze({ plan: {} })}>Leeren</button>
          <button type="button" className="neu-knopf" onClick={() => setAlles(!alles)}>{alles ? "Weniger Spalten" : "Alle Spalten"}</button></div>
        <div className="tab"><table className="bf-tab" id="bf-plan"><thead><tr><th>Abrechnung</th><th>Fällt raus</th><th>Mein Plan BWS neu</th>{alles && <><th>storniert</th><th>Restbereich</th></>}<th>BWS gesamt</th>{alles && <th>Restbereich</th>}<th>Stornoquote</th><th>Nötig je Abr.</th></tr></thead>
          <tbody>{zukunft.map((x) => { const c = erfuellt(x.f, z, S.art), n = x.noetig; return (
            <tr key={x.d} className={x.d === ziel.d ? "summe" : ""}>
              <td>{tag(x.d)}{c.ges && c.rest && c.quote && <small className="gut">alles erfüllt</small>}</td>
              <td>{x.raus ? kurz(x.raus.d) : "–"}</td>
              <td><Zahl name={`Plan BWS neu ${tag(x.d)}`} wert={x.p.neu} setze={(v) => setzePlan(x.d, { neu: v })} /></td>
              {alles && <><td><Zahl name={`Plan storniert ${tag(x.d)}`} wert={x.p.st} leer={b(x.zeile.st)} setze={(v) => setzePlan(x.d, { st: v })} /></td><td><Zahl name={`Plan Restbereich ${tag(x.d)}`} minus wert={x.p.rest} setze={(v) => setzePlan(x.d, { rest: v })} /></td></>}
              <td className={farbe(c.ges)}>{b(wert(x.f, S.art))}</td>{alles && <td className={farbe(c.rest)}>{b(x.f.rest)}</td>}<td className={farbe(c.quote)}>{p1(quote(x.f))}</td>
              <td>{n.x === Infinity ? "nicht möglich" : b(n.x / x.k)}</td>
            </tr>); })}</tbody></table></div>
        <p className="notiz" style={{ marginTop: 10 }}>„Nötig je Abr.“ gilt ohne deinen Plan. Stornos aus alten Verträgen kommen noch dazu, trag sie unter „Alle Spalten“ bei storniert ein.</p>
      </Auf>

      <Auf titel="Abrechnungen" sub={`${b(jetzt.neu)} neu, ${b(jetzt.st)} storniert`}>
        <div className="tab" style={{ marginTop: 12 }}><table className="bf-tab" id="bf-liste"><thead><tr><th>Abrechnung</th><th>BWS neu</th><th>storniert</th><th>BWS</th><th>Stornoquote</th><th>Restbereich</th></tr></thead>
          <tbody>{ist.map((x) => { const q = quote(x); return (
            <tr key={x.d}><td>{tag(x.d)}</td>
              <td><Zahl name={`BWS neu ${tag(x.d)}`} wert={x.neu} setze={(v) => setzeListe(x.d, { neu: v ?? 0 })} /></td><td><Zahl name={`storniert ${tag(x.d)}`} wert={x.st} setze={(v) => setzeListe(x.d, { st: v ?? 0 })} /></td>
              <td>{b(x.neu - x.st)}</td><td className={farbe(q == null ? null : q <= z.quote)}>{p1(q)}</td>
              <td><Zahl name={`Restbereich ${tag(x.d)}`} minus leer={x.stark ? b(restZeile({ ...x, rest: undefined }, S.art)) : "–"} wert={x.rest} setze={(v) => setzeListe(x.d, { rest: v })} /></td></tr>); })}
            <tr className="gesamt"><td>Gesamt</td><td>{b(jetzt.neu)}</td><td>{b(jetzt.st)}</td><td>{b(jetzt.neu - jetzt.st)}</td><td>{p1(quote(jetzt))}</td><td>{R.restJe ? b(jetzt.rest) : "–"}</td></tr></tbody></table></div>
        {ist.length > 1 && <p className="notiz" style={{ marginTop: 10 }}><button type="button" className="bf-link" onClick={weg}>Abrechnung {tag(letzte.d)} entfernen</button></p>}
      </Auf>

      <Auf titel="Einstellungen" sub="Ausgangswerte, Ziele, eingereichtes Geschäft">
        <div className="zr-felder bf-drei" style={{ marginTop: 12 }}>
          <Feld l="Eingereicht, noch nicht abgerechnet"><Zahl name="Eingereicht gesamt" wert={S.offen} setze={(v) => setze({ offen: v })} /></Feld>
          <Feld l="davon Restbereich"><Zahl name="Eingereicht Restbereich" wert={S.offenRest} setze={(v) => setze({ offenRest: v })} /></Feld>
          {R.restJe ? <Feld l="Restbereich bereits"><input disabled aria-label="Restbereich bereits" value={b(jetzt.rest)} /></Feld> : <Feld l="Restbereich bereits"><Zahl name="Restbereich Stand" minus leer="eintragen" wert={S.restStand} setze={(v) => setze({ restStand: v })} /></Feld>}
          <Feld l={`BWS neu, die am ${kurz(ziel.d)} noch zählt`} h={ov.neu != null ? "überschrieben, leeren = automatisch" : "automatisch"}><Zahl name="BWS neu bereits" wert={ov.neu} leer={b(ziel.basis.neu)} setze={(v) => setOv({ ...ov, neu: v })} /></Feld>
          <Feld l="davon storniert" h={ov.st != null ? "überschrieben, leeren = automatisch" : "automatisch"}><Zahl name="davon storniert" wert={ov.st} leer={b(ziel.basis.st)} setze={(v) => setOv({ ...ov, st: v })} /></Feld>
          <span />
          <Feld l="Ziel BWS gesamt"><Zahl name="Ziel BWS gesamt" wert={z.ges} setze={(v) => setze({ ziel: { ...S.ziel, ges: v } })} /></Feld>
          <Feld l="Ziel Restbereich"><Zahl name="Ziel Restbereich" wert={z.rest} setze={(v) => setze({ ziel: { ...S.ziel, rest: v } })} /></Feld>
          <Feld l="Stornoquote höchstens" u="%"><Zahl name="Ziel Stornoquote" komma wert={z.quote} setze={(v) => setze({ ziel: { ...S.ziel, quote: v } })} /></Feld></div>
        <div className="zeile" style={{ justifyContent: "flex-start", marginTop: 14 }}><span className="notiz" style={{ margin: 0 }}>Fürs Ziel zählt die BWS</span><div className="seg">
          <button type="button" className={S.art === "netto" ? "an" : ""} onClick={() => setze({ art: "netto" })}>nach Storno</button>
          <button type="button" className={S.art === "brutto" ? "an" : ""} onClick={() => setze({ art: "brutto" })}>nur BWS neu</button></div></div>
        <p className="notiz" style={{ marginTop: 12 }}>{!R.restJe && "Der Restbereich ist nur als Summe bekannt, sein Wegfall ist nicht eingerechnet. "}Deine Eingaben bleiben nur in diesem Browser gespeichert.</p>
      </Auf>
    </>
  );
}

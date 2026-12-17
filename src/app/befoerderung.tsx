"use client";
import { useState, useSyncExternalStore } from "react";
import { ANZAHL, LEER, erfuellt, leereListe, liesPraelux, noetig, quote, rechne, wert, type Plan, type Stand } from "@/lib/befoerderung";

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

function Einfuegen({ S, fertig }: { S: Stand; fertig?: () => void }) {
  const [text, setText] = useState("");
  const r = liesPraelux(text);
  const uebernehmen = () => {
    const alt = new Map(S.liste.map((x) => [x.d, x])), plan = { ...S.plan };
    r.zeilen.forEach((x) => { const a = alt.get(x.d), rest = a?.rest ?? plan[x.d]?.rest; alt.set(x.d, rest == null ? x : { ...x, rest }); delete plan[x.d]; });
    schreib({ ...S, liste: [...alt.values()].sort((x, y) => x.d.localeCompare(y.d)), plan });
    setText(""); fertig?.();
  };
  return (
    <div className="bf-ein">
      <p className="notiz">In PraeLux unter VP Statistik die Tabelle von der ersten bis zur letzten Abrechnung markieren, kopieren und hier einfügen.</p>
      <textarea id="bf-text" aria-label="Tabelle aus PraeLux" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Tabelle hier einfügen" />
      {text.trim() && <p className="notiz">{r.zeilen.length ? `${r.zeilen.length} Abrechnungen erkannt (${kurz(r.zeilen[0].d)} bis ${tag(r.zeilen.at(-1)!.d)}): ${b(r.zeilen.reduce((a, x) => a + x.neu, 0))} neu, ${b(r.zeilen.reduce((a, x) => a + x.st, 0))} storniert.` : "Keine Abrechnungen erkannt."}{r.unklar.length > 0 && <b className="mau"> Nicht lesbar: {r.unklar.join(", ")}</b>}</p>}
      <div><button type="button" className="neu-knopf" disabled={!r.zeilen.length} onClick={uebernehmen}>Übernehmen</button></div>
    </div>
  );
}

export function Befoerderung({ heute }: { heute: string }) {
  const S = useSyncExternalStore<Stand | null>(abo, lies, () => null);
  const [ov, setOv] = useState<{ neu?: number; st?: number }>({}); // überschriebene Ausgangswerte, gelten bis zum Wechsel des Stichtags
  const [ein, setEin] = useState(false);
  if (!S) return <div className="karte"><p className="notiz">Lädt …</p></div>;
  const R = rechne(S), { z, ist, jetzt, zukunft, ziel } = R;

  if (!ziel) return (
    <div className="karte"><div className="kt">Abrechnungen übernehmen</div><Einfuegen S={S} />
      <p className="notiz" style={{ marginTop: 14 }}>Oder von Hand: <button type="button" className="bf-link" onClick={() => schreib({ ...S, liste: leereListe(heute) })}>leere Tabelle anlegen</button></p></div>
  );

  const setze = (n: Partial<Stand>) => schreib({ ...S, ...n });
  const setzeListe = (d: string, n: Partial<{ neu: number; st: number; rest: number | undefined }>) => setze({ liste: S.liste.map((x) => (x.d === d ? { ...x, ...n } : x)) });
  const setzePlan = (d: string, n: Plan) => setze({ plan: { ...S.plan, [d]: { ...S.plan[d], ...n } } });
  const waehle = (d: string) => { setOv({}); setze({ stichtag: d }); };
  const ok = erfuellt(jetzt, z, S.art), w = wert(jetzt, S.art), erlaubt = (jetzt.neu * z.quote) / 100;

  const A = { neu: ov.neu ?? ziel.basis.neu, st: ov.st ?? ziel.basis.st, rest: ziel.basis.rest }, N = noetig(A, z, S.art, R.s), k = ziel.k;
  const offen = S.offen ?? 0, geht = N.x !== Infinity, X = geht ? Math.max(0, N.x - offen) : 0, XR = N.rest == null || N.rest === Infinity ? null : Math.max(0, N.rest - (S.offenRest ?? 0));
  const dann = { neu: A.neu + offen + X, st: A.st + (offen + X) * R.s };
  const je = (v: number) => (k === 1 ? "in dieser einen Abrechnung" : `${b(v / k)} je Abrechnung, bei ${k} Abrechnungen`);
  const warum = N.grund === "quote" ? `Die Stornoquote gibt den Ausschlag. Für die ${b(z.ges)} allein reichen ${b(Math.max(0, N.ges - offen))}.`
    : N.grund === "rest" ? "Der Restbereich gibt den Ausschlag." : `Die ${b(z.ges)} geben den Ausschlag, nicht die Stornoquote.`;

  const geplant = zukunft.some((x) => x.zeile.neu || x.zeile.st);
  const punkte = [{ d: "", f: jetzt }, ...zukunft].map((x) => ({ d: x.d, q: quote(x.f) })), mx = Math.max(z.quote * 1.5, ...punkte.map((x) => x.q ?? 0)) * 1.05;
  const fuelle = (art: "noetig" | "schnitt") => {
    const plan: Record<string, Plan> = {}, n = ziel.noetig, f = S.art === "netto" ? 1 - R.s : 1;
    zukunft.forEach((x) => {
      if (art === "schnitt") plan[x.d] = { neu: Math.round(jetzt.neu / ist.length) };
      else if (x.k <= k) plan[x.d] = { neu: Math.ceil(n.x / k), st: Math.floor((n.x / k) * R.s), ...(n.rest ? { rest: Math.ceil((n.rest * f) / k) } : {}) };
    });
    setze({ plan });
  };
  const abgerechnet = () => {
    const x = zukunft[0], plan = { ...S.plan }; delete plan[x.d]; setOv({});
    setze({ liste: [...S.liste, { d: x.d, neu: x.zeile.neu, st: x.zeile.st, ...(x.p.rest != null ? { rest: x.p.rest } : {}) }], plan, stichtag: S.stichtag === x.d ? undefined : S.stichtag });
  };
  const zurueck = () => { const x = ist.at(-1)!; setOv({}); setze({ liste: S.liste.filter((y) => y.d !== x.d), plan: { ...S.plan, [x.d]: { neu: x.neu, st: x.st, rest: x.rest } } }); };
  const balken = (v: number, von: number) => <div className="meter"><i style={{ left: 0, width: `${Math.max(0, Math.min(100, (v / von) * 100))}%`, background: v >= von ? "var(--ok)" : "var(--r)" }} /></div>;

  return (
    <>
      <div className="zeile">
        <p className="sub">Es zählen die letzten {ANZAHL} Abrechnungen. Mit jeder neuen fällt die älteste raus.</p>
        <div className="zeile"><span className="notiz" style={{ margin: 0 }}>Ziel zählt</span><div className="seg">
          <button type="button" className={S.art === "netto" ? "an" : ""} onClick={() => setze({ art: "netto" })}>nach Storno</button>
          <button type="button" className={S.art === "brutto" ? "an" : ""} onClick={() => setze({ art: "brutto" })}>nur BWS neu</button></div></div>
      </div>

      <div className="raster drei">
        <div className="karte"><div className="lab">BWS gesamt</div><div className="gross">{b(w)}</div>{balken(w, z.ges)}
          <div className="notiz" style={{ marginTop: 8 }}>{ok.ges ? `Ziel ${b(z.ges)} erreicht` : `Es fehlen ${b(z.ges - w)} bis ${b(z.ges)}`}</div></div>
        <div className="karte"><div className="lab">Restbereich</div><div className="gross">{b(jetzt.rest)}</div>{jetzt.rest != null && balken(jetzt.rest, z.rest)}
          <div className="notiz" style={{ marginTop: 8 }}>{jetzt.rest == null ? "Trag deinen Stand unten ein" : ok.rest ? `Ziel ${b(z.rest)} erreicht` : `Es fehlen ${b(z.rest - jetzt.rest)} bis ${b(z.rest)}`}</div></div>
        <div className="karte"><div className="lab">Stornoquote</div><div className={`gross ${farbe(ok.quote)}`}>{p1(quote(jetzt))}</div>
          <div className="notiz" style={{ marginTop: 8 }}>{b(jetzt.st)} von {b(jetzt.neu)} storniert. {ok.quote === false ? `Bei ${z.quote} % wären ${b(erlaubt)} erlaubt, also ${b(jetzt.st - erlaubt)} zu viel.` : `Grenze ${z.quote} %.`}</div></div>
      </div>

      <div className="karte">
        <div className="kt" style={{ marginBottom: 2 }}>Was fehlt noch bis zum Stichtag?</div>
        <p className="notiz">Ausgangswerte kommen aus deinen Abrechnungen, ohne die, die bis dahin rausfallen. Du kannst sie überschreiben.</p>
        <div className="zr-gitter">
          <div className="zr-felder bf-felder">
            <Feld l="Stichtag" h={k === 1 ? "noch 1 Abrechnung" : `noch ${k} Abrechnungen`}><select id="bf-stichtag" value={ziel.d} onChange={(e) => waehle(e.target.value)}>{zukunft.map((x) => <option key={x.d} value={x.d}>{tag(x.d)}</option>)}</select></Feld>
            <Feld l="Storno im Neugeschäft" h="deine Annahme" u="%"><Zahl name="Storno im Neugeschäft" komma wert={S.stq} setze={(v) => setze({ stq: Math.min(100, v ?? 0) })} /></Feld>
            <Feld l="BWS neu bereits im Fenster" h={ov.neu != null ? "überschrieben, leeren = automatisch" : "zählt am Stichtag noch"}><Zahl name="BWS neu bereits" wert={ov.neu} leer={b(ziel.basis.neu)} setze={(v) => setOv({ ...ov, neu: v })} /></Feld>
            <Feld l="davon storniert" h={ov.st != null ? "überschrieben, leeren = automatisch" : "zählt am Stichtag noch"}><Zahl name="davon storniert" wert={ov.st} leer={b(ziel.basis.st)} setze={(v) => setOv({ ...ov, st: v })} /></Feld>
            <Feld l="Eingereicht, nicht abgerechnet" h="gesamt"><Zahl name="Eingereicht gesamt" wert={S.offen} setze={(v) => setze({ offen: v })} /></Feld>
            <Feld l="davon Restbereich"><Zahl name="Eingereicht Restbereich" wert={S.offenRest} setze={(v) => setze({ offenRest: v })} /></Feld>
            {R.restJe ? <Feld l="Restbereich bereits" h="aus der Tabelle unten"><input disabled aria-label="Restbereich bereits" value={b(ziel.basis.rest)} /></Feld>
              : <Feld l="Restbereich bereits" h="außerhalb der stärksten Struktur"><Zahl name="Restbereich bereits" minus leer="eintragen" wert={S.restStand} setze={(v) => setze({ restStand: v })} /></Feld>}
          </div>
          <div className="zr-erg">
            {geht ? <><div className="lab">BWS neu, die noch kommen muss</div><div className="gross" id="bf-x">{b(X)}</div><div className="notiz">{X ? je(X) : "Reicht schon"}</div></>
              : <><div className="lab">So nicht erreichbar</div><div className="notiz">Bei {p1(S.stq)} Storno im Neugeschäft kommst du nicht auf {z.quote} %. Es muss darunter liegen.</div></>}
            <div className="lab" style={{ marginTop: 14 }}>davon im Restbereich</div><div className="mittel">{b(XR)}</div><div className="notiz">{XR == null ? (N.rest == null ? "Stand Restbereich fehlt noch" : "") : XR ? je(XR) : "Reicht schon"}</div>
            {geht && <p className="notiz" style={{ marginTop: 14 }}>{X > 0 && `${warum} `}Am {tag(ziel.d)} stündest du dann bei {b(wert(dann, S.art))} BWS und {p1(quote(dann))} Storno.</p>}
          </div>
        </div>
      </div>

      <div className="karte">
        <div className="kt" style={{ marginBottom: 2 }}>So entwickelt sich die Stornoquote</div>
        <p className="notiz">{geplant ? "Mit deinem Plan aus der Tabelle darunter." : "Ohne neues Geschäft, nur durch den Wegfall der alten Abrechnungen."} Balken antippen setzt den Stichtag.</p>
        <div className="bf-rollen"><div className="bf-balken">
          <div className="dg-soll" style={{ bottom: `${22 + (z.quote / mx) * 150}px` }}><span>{z.quote} %</span></div>
          {punkte.map((x, i) => <button key={x.d || "stand"} type="button" disabled={!i} title={i ? tag(x.d) : "Stand jetzt"} className={x.d === ziel.d ? "an" : ""} onClick={() => waehle(x.d)}>
            <b>{x.q == null ? "–" : x.q.toLocaleString("de-DE", { maximumFractionDigits: 1 })}</b><i className={x.q != null && x.q <= z.quote ? "gut" : ""} style={{ height: ((x.q ?? 0) / mx) * 150 }} /><span>{i ? kurz(x.d) : "Stand"}</span></button>)}
        </div></div>
      </div>

      <div className="zeile"><div><h2>Kommende Abrechnungen</h2><p className="sub">Dein Plan, der Stand danach, und was jede Abrechnung bis dahin bringen müsste (ohne Plan, bei {p1(S.stq)} Storno).</p></div>
        <div className="chips">
          <button type="button" className="neu-knopf" disabled={ziel.noetig.x === Infinity} onClick={() => fuelle("noetig")}>Nötiges bis {kurz(ziel.d)} eintragen</button>
          <button type="button" className="neu-knopf" onClick={() => fuelle("schnitt")}>Mein Schnitt</button>
          <button type="button" className="neu-knopf" onClick={() => setze({ plan: {} })}>Plan leeren</button></div></div>
      <div className="tab"><table className="bf-tab"><thead><tr><th>Abrechnung</th><th>Fällt raus</th><th>Plan BWS neu</th><th>Plan storniert</th><th>Plan Rest</th><th>BWS gesamt</th><th>Restbereich</th><th>Stornoquote</th><th>Nötig je Abr.</th><th>Nötig je Monat</th></tr></thead>
        <tbody>{zukunft.map((x) => { const c = erfuellt(x.f, z, S.art), n = x.noetig; return (
          <tr key={x.d} className={x.d === ziel.d ? "summe" : ""}>
            <td>{tag(x.d)}{c.ges && c.rest && c.quote && <small className="gut">alles erfüllt</small>}{x.k === 1 && (x.zeile.neu > 0 || x.zeile.st > 0) && <small><button type="button" className="bf-link" onClick={abgerechnet}>ist abgerechnet</button></small>}</td>
            <td>{x.raus ? <>{kurz(x.raus.d)}<small>{b(x.raus.neu)} / {b(x.raus.st)}</small></> : "–"}</td>
            <td><Zahl name={`Plan BWS neu ${tag(x.d)}`} wert={x.p.neu} setze={(v) => setzePlan(x.d, { neu: v })} /></td>
            <td><Zahl name={`Plan storniert ${tag(x.d)}`} wert={x.p.st} leer={b(x.zeile.st)} setze={(v) => setzePlan(x.d, { st: v })} /></td>
            <td><Zahl name={`Plan Restbereich ${tag(x.d)}`} minus wert={x.p.rest} setze={(v) => setzePlan(x.d, { rest: v })} /></td>
            <td className={farbe(c.ges)}>{b(wert(x.f, S.art))}</td><td className={farbe(c.rest)}>{b(x.f.rest)}</td><td className={farbe(c.quote)}>{p1(quote(x.f))}</td>
            <td><b>{n.x === Infinity ? "nicht möglich" : b(n.x / x.k)}</b>{n.rest != null && n.rest !== Infinity && <small>davon Rest {b(n.rest / x.k)}</small>}</td><td>{n.x === Infinity ? "–" : b((n.x / x.k) * 2)}</td>
          </tr>); })}</tbody></table></div>

      <div className="zeile"><div><h2>Abgerechnet</h2><p className="sub">Trägst du den Restbereich je Abrechnung ein, fällt auch er mit der Zeit richtig raus.</p></div>
        <button type="button" className="neu-knopf" onClick={() => setEin(!ein)}>{ein ? "Schließen" : "Aus PraeLux einfügen"}</button></div>
      {ein && <div className="karte"><Einfuegen S={S} fertig={() => { setEin(false); setOv({}); }} /></div>}
      <div className="tab"><table className="bf-tab"><thead><tr><th>Abrechnung</th><th>BWS neu</th><th>storniert</th><th>BWS</th><th>Stornoquote</th><th>davon Restbereich</th><th>Fällt raus mit</th></tr></thead>
        <tbody>{ist.map((x, i) => { const q = quote(x), raus = zukunft.find((y) => y.raus?.d === x.d); return (
          <tr key={x.d}><td>{tag(x.d)}{i === ist.length - 1 && ist.length > 1 && <small><button type="button" className="bf-link" onClick={zurueck}>zurück in den Plan</button></small>}</td>
            <td><Zahl name={`BWS neu ${tag(x.d)}`} wert={x.neu} setze={(v) => setzeListe(x.d, { neu: v ?? 0 })} /></td><td><Zahl name={`storniert ${tag(x.d)}`} wert={x.st} setze={(v) => setzeListe(x.d, { st: v ?? 0 })} /></td>
            <td><b>{b(x.neu - x.st)}</b></td><td className={farbe(q == null ? null : q <= z.quote)}>{p1(q)}</td>
            <td><Zahl name={`Restbereich ${tag(x.d)}`} minus leer="–" wert={x.rest} setze={(v) => setzeListe(x.d, { rest: v })} /></td><td>{raus ? tag(raus.d) : "–"}</td></tr>); })}
          <tr className="gesamt"><td>Gesamt</td><td>{b(jetzt.neu)}</td><td>{b(jetzt.st)}</td><td>{b(jetzt.neu - jetzt.st)}</td><td>{p1(quote(jetzt))}</td><td>{R.restJe ? b(jetzt.rest) : "–"}</td><td /></tr></tbody></table></div>

      <div className="karte"><div className="kt">Bedingungen</div><div className="zr-felder bf-drei">
        <Feld l="BWS gesamt"><Zahl name="Ziel BWS gesamt" wert={z.ges} setze={(v) => setze({ ziel: { ...S.ziel, ges: v } })} /></Feld>
        <Feld l="Restbereich"><Zahl name="Ziel Restbereich" wert={z.rest} setze={(v) => setze({ ziel: { ...S.ziel, rest: v } })} /></Feld>
        <Feld l="Stornoquote höchstens" u="%"><Zahl name="Ziel Stornoquote" komma wert={z.quote} setze={(v) => setze({ ziel: { ...S.ziel, quote: v } })} /></Feld></div>
        <p className="notiz" style={{ marginTop: 12 }}>Gerechnet wird mit einer festen Stornoquote auf das neue Geschäft. Stornos aus älteren Verträgen kommen noch dazu: Dafür bei „Plan storniert“ mehr eintragen.{!R.restJe && " Der Restbereich ist nur als Summe bekannt, sein Wegfall ist nicht eingerechnet."} Deine Eingaben bleiben nur in diesem Browser gespeichert.</p></div>
    </>
  );
}

"use client";
import { useState } from "react";

// Zukunftsrechner (wie in New Life): Aktivität je Partner → T1 → BWS → Auszahlung
export type Werte = { partner: number; nachr: number; std: number; tage: number; antw: number; tel: number; t1: number; bwsT1: number; storno: number; satz: number };
const STANDARD: Omit<Werte, "partner"> = { nachr: 100, std: 2, tage: 30, antw: 10, tel: 40, t1: 25, bwsT1: 25000, storno: 0, satz: 3.56 };

const rechne = (w: Werte) => {
  const t1 = w.nachr * w.tage * (w.antw / 100) * (w.tel / 100) * (w.t1 / 100);
  const bws = t1 * w.bwsT1 * (1 - w.storno / 100);
  const team = bws * w.partner;
  return { t1, bws, team, geld: team * (w.satz / 1000) };
};
const eur = (v: number) => `${Math.round(v).toLocaleString("de-DE")} €`;
const z1 = (v: number) => (Math.round(v * 10) / 10).toLocaleString("de-DE");

const FELDER: [keyof Werte, string, string, number][] = [
  ["partner", "Aktive Partner", "", 1], ["nachr", "Nachrichten je Tag", "", 5], ["std", "Akquise-Std. je Tag", "", 0.5], ["tage", "Akquise-Tage im Monat", "", 1],
  ["antw", "Nachricht → Antwort", "%", 0.5], ["tel", "Antwort → Telefonat", "%", 0.5], ["t1", "Telefonat → T1", "%", 0.5],
  ["bwsT1", "BWS je T1", "€", 1000], ["storno", "Storno", "%", 1], ["satz", "Auszahlung je BWS", "‰", 0.01],
];

export function Zukunftsrechner({ ist }: { ist: Werte }) {
  const [w, setW] = useState<Werte>(ist);
  const [quelle, setQuelle] = useState<"ist" | "standard" | "eigen">("ist");
  const r = rechne(w), modell = rechne({ ...STANDARD, partner: w.partner }), rIst = rechne(ist);
  const setze = (k: keyof Werte, v: string) => { const n = parseFloat(v.replace(",", ".")); setW({ ...w, [k]: isNaN(n) ? 0 : n }); setQuelle("eigen"); };
  return (
    <div className="karte zr-karte">
      <div className="zeile">
        <div className="kt" style={{ margin: 0 }}>Zukunftsrechner</div>
        <div className="seg">
          <button type="button" className={quelle === "ist" ? "an" : ""} onClick={() => { setW(ist); setQuelle("ist"); }}>Ist (30 Tage)</button>
          <button type="button" className={quelle === "standard" ? "an" : ""} onClick={() => { setW({ ...STANDARD, partner: w.partner }); setQuelle("standard"); }}>Standard-Modell</button>
        </div>
      </div>
      <div className="zr-gitter">
        <div className="zr-felder">
          {FELDER.map(([k, l, u, step]) => (
            <label key={k}><span>{l}</span>
              <span className="zr-ein"><input id={`zr-${k}`} type="number" inputMode="decimal" step={step} min={0} value={Math.round(w[k] * 100) / 100} onChange={(e) => setze(k, e.target.value)} />{u && <em>{u}</em>}</span>
            </label>
          ))}
        </div>
        <div className="zr-erg">
          <div className="lab">Team-BWS im Monat</div>
          <div className="gross">{eur(r.team)}</div>
          <div className="notiz">{z1(r.t1)} T1 und {eur(r.bws)} BWS je Partner · {w.std ? `${z1(w.nachr / w.std)} Nachrichten je Akquise-Std.` : ""}</div>
          <div className="mini">
            <div><div className="lab">Auszahlung / Monat</div><div className="mittel">{eur(r.geld)}</div></div>
            <div><div className="lab">vom Standard-Modell</div><div className="mittel">{modell.team ? `${z1((r.team / modell.team) * 100)} %` : "–"}</div></div>
            <div><div className="lab">gegenüber Ist</div><div className="mittel">{rIst.team ? `× ${z1(r.team / rIst.team)}` : "–"}</div></div>
          </div>
          <p className="notiz" style={{ marginTop: 10 }}>T1 je Partner = Nachrichten × Tage × Antwortquote × Telefonquote × T1-Quote. Auszahlung = Team-BWS × Satz in ‰ (3,56 ‰ wie in New Life, nach Stornoreserve). Werte frei änderbar.</p>
        </div>
      </div>
    </div>
  );
}

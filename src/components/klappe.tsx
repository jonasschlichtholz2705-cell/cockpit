"use client";

import { useEffect, useState } from "react";

// Karte mit Kopfzeile zum Auf- und Zuklappen – auf Handy und Laptop.
// Ohne eigene Wahl: offen, außer `zuAufHandy` (dann auf dem Handy zu, am Laptop offen).
// Die Wahl merkt sich der Browser je Karte (über den Titel bzw. `merken`).
const SPEICHER = "team-app-klappe";

function lesen(): Record<string, boolean> {
  try { return JSON.parse(localStorage.getItem(SPEICHER) ?? "{}"); } catch { return {}; }
}

export function Klappe({ titel, sub, rechts, zuAufHandy = false, className = "", innen = "p-4", titelKlasse = "font-semibold", merken, children }: {
  titel: React.ReactNode; sub?: React.ReactNode; rechts?: React.ReactNode; zuAufHandy?: boolean; className?: string; innen?: string;
  titelKlasse?: string; merken?: string; children: React.ReactNode;
}) {
  const schluessel = merken ?? (typeof titel === "string" ? titel.replace(/\(\d+\)|\d+/g, "").trim() : undefined);
  // null = noch keine eigene Wahl → Standard je Bildschirmgröße (per CSS, ohne Springen)
  const [zu, setZu] = useState<boolean | null>(null);
  useEffect(() => {
    if (!schluessel) return;
    const w = lesen()[schluessel];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- einmalig die gemerkte Wahl aus dem Browser laden
    if (typeof w === "boolean") setZu(w);
  }, [schluessel]);

  const umschalten = () => {
    const istZu = zu ?? (zuAufHandy && typeof window !== "undefined" && window.innerWidth < 1024);
    const neu = !istZu;
    setZu(neu);
    if (schluessel) try { localStorage.setItem(SPEICHER, JSON.stringify({ ...lesen(), [schluessel]: neu })); } catch { /* egal */ }
  };

  const inhaltKlasse = zu === null ? (zuAufHandy ? "hidden lg:block" : "") : zu ? "hidden" : "";
  const pfeilKlasse = zu === null ? (zuAufHandy ? "lg:rotate-180" : "rotate-180") : zu ? "" : "rotate-180";
  const kopfKlasse = zu === null ? (zuAufHandy ? "py-3.5 lg:pt-3.5 lg:pb-1" : "pt-3.5 pb-1") : zu ? "py-3.5" : "pt-3.5 pb-1";

  return (
    <section className={`rounded-2xl border border-line bg-card ${className}`}>
      <button type="button" onClick={umschalten} aria-expanded={zu === null ? undefined : !zu}
        className={`flex w-full items-center justify-between gap-3 px-4 ${kopfKlasse} text-left`}>
        <span className="min-w-0">
          <span className={`block ${titelKlasse}`}>{titel}</span>
          {sub && <span className="block text-xs font-normal text-muted">{sub}</span>}
        </span>
        <span className="flex shrink-0 items-center gap-2 text-xs text-muted">
          {rechts}
          <span className={`text-base transition-transform ${pfeilKlasse}`} aria-hidden>⌄</span>
        </span>
      </button>
      <div className={`${inhaltKlasse} ${innen} pt-1`}>{children}</div>
    </section>
  );
}

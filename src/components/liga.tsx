import { Klappe } from "@/components/klappe";
import Link from "next/link";
import { LIGA_GLOW, ligaEffekt, ligaIconSrc, ligaIdx } from "@/lib/liga-icons";

type Liga = { liga: string; stufe?: string; farbe: string; idx?: number };

// Liga-Abzeichen als Grafik mit Effekt (lvIcon)
export function LigaIcon({ liga, idx, size = 28 }: { liga: string; idx?: number; size?: number }) {
  const i = ligaIdx(liga, idx), src = ligaIconSrc(i);
  return (
    <span className={`lvi-w ${ligaEffekt(i)}`} style={{ ["--m" as string]: `url("${src}")`, width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" width={size} height={size} />
    </span>
  );
}

// Abzeichen: Icon + Stufe in Liga-Farbe (lvBadge / .lvb2)
export function LigaBadge({ liga, stufe, farbe, idx, size = 26 }: Liga & { size?: number }) {
  return (
    <span className="inline-flex items-center gap-1 align-middle leading-none" title={`${liga} ${stufe ?? ""}`}
      style={{ filter: `drop-shadow(0 0 5px ${LIGA_GLOW[ligaIdx(liga, idx)]})` }}>
      <LigaIcon liga={liga} idx={idx} size={size} />
      {stufe ? <b className="font-[family-name:var(--font-hud)] text-xs tracking-wide" style={{ color: farbe }}>{stufe}</b> : null}
    </span>
  );
}

// Name mit Liga-Effekt (lvName), klickbar zum Profil
export function SpielerName({ id, name, liga, idx, farbe, klein }: { id: string; name: string; liga?: string; idx?: number; farbe?: string; klein?: boolean }) {
  const cls = liga ? `lvn ${ligaEffekt(ligaIdx(liga, idx))}` : "font-medium";
  return <Link href={`/profil/${id}`} className={`${cls} hover:underline ${klein ? "text-sm" : ""}`} style={!liga && farbe ? { color: farbe } : undefined}>{name}</Link>;
}

export function LigaName({ name, liga, idx, className = "" }: { name: string; liga: string; idx?: number; className?: string }) {
  return <span className={`lvn ${ligaEffekt(ligaIdx(liga, idx))} ${className}`}>{name}</span>;
}

export const de = (n: number, nachkomma = 0) =>
  Number(n || 0).toLocaleString("de-DE", { minimumFractionDigits: nachkomma, maximumFractionDigits: nachkomma });

export function Karte({ titel, children, sub, breit, zu }: { titel?: string; sub?: string; children?: React.ReactNode; breit?: boolean; zu?: boolean }) {
  // Mit Titel: auf dem Handy auf- und zuklappbar (zu = startet zugeklappt), auf dem Laptop immer offen
  if (titel) return (
    <Klappe titel={titel} sub={sub} zuAufHandy={zu} className={breit ? "breit" : ""} innen="px-4 pb-4" titelKlasse="font-[family-name:var(--font-hud)] font-semibold">
      {children}
    </Klappe>
  );
  return (
    <section className={`rounded-2xl border border-line bg-card p-4 ${breit ? "breit" : ""}`}>
      {titel && <h2 className="font-[family-name:var(--font-hud)] font-semibold">{titel}</h2>}
      {sub && <p className="text-xs text-muted">{sub}</p>}
      <div className={titel || sub ? "mt-3" : ""}>{children}</div>
    </section>
  );
}

export function Balken({ wert, farbe }: { wert: number; farbe?: string }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-surface3">
      <div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, wert))}%`, background: farbe ?? "var(--accent)" }} />
    </div>
  );
}

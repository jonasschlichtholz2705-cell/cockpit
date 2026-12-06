"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

// Bereichsauswahl als Dropdown: Gesamt / Restbereich oben, einzelne Linien darunter
export function BereichWahl({ wert, optionen }: { wert: string; optionen: { id: string; name: string; href: string; sum: boolean }[] }) {
  const router = useRouter();
  const [laeuft, start] = useTransition();
  const sum = optionen.filter((o) => o.sum), linien = optionen.filter((o) => !o.sum);
  return (
    <label className={`bw ${laeuft ? "laeuft" : ""}`}>
      <span>Bereich</span>
      <select id="bereich" value={wert} onChange={(e) => { const o = optionen.find((x) => x.id === e.target.value); if (o) start(() => router.push(o.href, { scroll: false })); }}>
        <optgroup label="Zusammen">{sum.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</optgroup>
        <optgroup label="Direkte Linien">{linien.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</optgroup>
      </select>
    </label>
  );
}

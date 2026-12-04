"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { neuLaden } from "./actions";

export function NeuLaden() {
  const [laeuft, start] = useTransition();
  const router = useRouter();
  return (
    <button type="button" className="neu-knopf" disabled={laeuft} onClick={() => start(async () => { await neuLaden(); router.refresh(); })}>
      {laeuft ? "Lädt …" : "↻ Jetzt aktualisieren"}
    </button>
  );
}

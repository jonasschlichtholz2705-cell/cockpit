"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { pruefeCode, sendeCode, type LoginZustand } from "./actions";

const START: LoginZustand = { schritt: "email", email: "" };

export function LoginFormular() {
  const [mailZustand, mailAktion, mailLaeuft] = useActionState(sendeCode, START);
  const [codeZustand, codeAktion, codeLaeuft] = useActionState(pruefeCode, START);
  const [neu, setNeu] = useState(false);
  // Einladungslink: /login?email=… füllt die E-Mail schon vor
  const feld = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get("email");
    if (e && feld.current && !feld.current.value) feld.current.value = e;
  }, []);

  const imCodeSchritt = !neu && mailZustand.schritt === "code";
  const email = mailZustand.email;

  if (!imCodeSchritt) {
    return (
      <form action={(f) => { setNeu(false); mailAktion(f); }} className="flex flex-col gap-3">
        <label className="text-sm font-medium" htmlFor="email">E-Mail</label>
        <input
          ref={feld} id="email" name="email" type="email" autoComplete="email" inputMode="email" required
          defaultValue={mailZustand.email} placeholder="du@beispiel.de"
          className="rounded-xl border border-line bg-card px-4 py-3 text-base outline-none focus:border-accent"
        />
        {mailZustand.fehler && <p className="text-sm text-[var(--bad)]">{mailZustand.fehler}</p>}
        <button disabled={mailLaeuft} className="rounded-xl bg-accent px-4 py-3 font-semibold text-white disabled:opacity-60">
          {mailLaeuft ? "Schicke Code …" : "Code schicken"}
        </button>
      </form>
    );
  }

  return (
    <form action={codeAktion} className="flex flex-col gap-3">
      <p className="text-sm text-muted">{mailZustand.info ?? `Code an ${email} geschickt.`}</p>
      <input type="hidden" name="email" value={email} />
      <label className="text-sm font-medium" htmlFor="code">Code aus der E-Mail</label>
      <input
        id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]*" maxLength={7} required
        autoFocus placeholder="123456"
        className="rounded-xl border border-line bg-card px-4 py-3 text-center font-mono text-2xl tracking-[0.4em] outline-none focus:border-accent"
      />
      {codeZustand.fehler && <p className="text-sm text-[var(--bad)]">{codeZustand.fehler}</p>}
      <button disabled={codeLaeuft} className="rounded-xl bg-accent px-4 py-3 font-semibold text-white disabled:opacity-60">
        {codeLaeuft ? "Prüfe …" : "Anmelden"}
      </button>
      <button type="button" onClick={() => setNeu(true)} className="text-sm text-muted underline">
        Andere E-Mail / neuen Code anfordern
      </button>
    </form>
  );
}

"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Ziel des Anmelde-Links aus der Mail: übernimmt die Sitzung aus der Adresse und leitet zur App.
export function Anmeldung() {
  const [fehler, setFehler] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const query = new URLSearchParams(window.location.search);
    const fertig = () => window.location.replace("/");

    (async () => {
      const fehlerText = hash.get("error_description") ?? query.get("error_description");
      if (fehlerText) return setFehler("Der Link ist abgelaufen oder wurde schon benutzt. Fordere einfach einen neuen an.");

      const access_token = hash.get("access_token");
      const refresh_token = hash.get("refresh_token");
      if (access_token && refresh_token) {
        const { error } = await supabase.auth.setSession({ access_token, refresh_token });
        return error ? setFehler("Anmeldung fehlgeschlagen. Fordere einen neuen Link an.") : fertig();
      }
      const code = query.get("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        return error ? setFehler("Bitte öffne den Link auf dem Gerät, auf dem du ihn angefordert hast, oder fordere einen neuen an.") : fertig();
      }
      setFehler("Kein gültiger Anmelde-Link.");
    })();
  }, []);

  if (!fehler) return <p className="text-center text-muted">Du wirst angemeldet …</p>;
  return (
    <div className="rounded-2xl border border-line bg-card p-6 text-center">
      <p>{fehler}</p>
      <a href="/login" className="mt-4 inline-block rounded-xl bg-accent px-4 py-3 font-semibold text-white">Zur Anmeldung</a>
    </div>
  );
}

# Cockpit

Jonas' Cockpit als eigene App: Umsatz und Zeitfenster, Direkte Ebene, Akquise und Termine.

- Akquise und Struktur kommen aus der Team-App-Datenbank (Supabase), Login mit demselben E-Mail-Code wie in der Team-App.
- Termine, Umsatz und Ziele kommen aus Elite Call, nur lesend.
- Reiter Beförderung: Stornoquote, BWS gesamt und Restbereich über die letzten 12 Abrechnungen (`src/lib/befoerderung.ts` rechnet, `src/app/befoerderung.tsx` zeigt). Zahlen kommen per Einfügen aus PraeLux (VP Statistik) und liegen nur im Browser (`localStorage`, `cockpit-befoerderung-v1`), nie im Repo.
- Nur Admins der Team-App sehen Daten.

Umgebungsvariablen: siehe `.env.example`. Werte nur in Vercel, nie im Repo.

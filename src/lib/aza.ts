import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

// AzA aus PraeLux (Antragsstatus → Kundenprozesse). Letzter guter Stand liegt als JSON
// in einem privaten Supabase-Storage-Bucket der Team-App, falls PraeLux mal nicht erreichbar ist.
export type AzaMonat = { m: string; aza: number; ein: number }; // m = "12.2026"
export type AzaVertrag = { m: string; d: string; k: string; vp: string; sv?: string; bws: number }; // sv = Führungskraft des VP laut PraeLux
export type Aza = { stand: string; monate: AzaMonat[]; vertraege: AzaVertrag[] };

const BUCKET = "cockpit", DATEI = "aza.json";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = SupabaseClient<any, any, any>;

export async function leseAza(db: Db): Promise<Aza | null> {
  const { data } = await db.storage.from(BUCKET).download(DATEI);
  if (!data) return null;
  try { return JSON.parse(await data.text()) as Aza; } catch { return null; }
}

export async function speichereAza(db: Db, aza: Aza) {
  const body = new Blob([JSON.stringify(aza)], { type: "application/json" });
  let { error } = await db.storage.from(BUCKET).upload(DATEI, body, { upsert: true, contentType: "application/json" });
  if (error && /not found|bucket/i.test(error.message)) {
    await db.storage.createBucket(BUCKET, { public: false });
    ({ error } = await db.storage.from(BUCKET).upload(DATEI, body, { upsert: true, contentType: "application/json" }));
  }
  if (error) throw new Error(error.message);
}

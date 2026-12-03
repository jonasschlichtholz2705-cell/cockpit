import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type Ich = {
  id: string;
  name: string;
  rolle: string;
  position: string | null;
  typ: string | null;
  fk_id: string | null;
};

// Der angemeldete Partner (oder null, wenn nicht angemeldet / nicht zugeordnet)
export const ladeIch = cache(async function ladeIch() {
  await connection(); // immer zur Anfragezeit rendern (Sitzung, Uhrzeit)
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return { supabase, ich: null as Ich | null, email: null as string | null };
  const { data } = await supabase
    .from("partner")
    .select("id, name, rolle, position, typ, fk_id")
    .eq("user_id", userId)
    .maybeSingle();
  return { supabase, ich: (data as Ich | null) ?? null, email: (auth?.claims?.email as string) ?? null };
});

"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@/lib/supabase/server";
import { supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";

export type LoginZustand = { schritt: "email" | "code"; email: string; fehler?: string; info?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function sendeCode(_: LoginZustand, form: FormData): Promise<LoginZustand> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return { schritt: "email", email, fehler: "Bitte gib eine gültige E-Mail-Adresse ein." };

  // Implicit-Flow: Der Link in der Mail funktioniert auch auf einem anderen Gerät als dem, auf dem er angefordert wurde.
  const h = await headers();
  const origin = h.get("origin") ?? `https://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const supabase = createServerClient(supabaseUrl(), supabasePublishableKey(), {
    auth: { flowType: "implicit", persistSession: false },
    cookies: { getAll: () => [], setAll: () => {} },
  });
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) {
    const nichtFrei = /signup|not allowed|not found/i.test(error.message);
    return {
      schritt: "email",
      email,
      fehler: nichtFrei
        ? "Diese E-Mail ist noch nicht freigeschaltet. Sag Jonas Bescheid."
        : error.status === 429
          ? "Zu viele Versuche. Warte kurz und probier es dann nochmal."
          : "Der Code konnte nicht verschickt werden. Probier es gleich nochmal.",
    };
  }
  return { schritt: "code", email, info: `Wir haben dir einen 6-stelligen Code an ${email} geschickt.` };
}

export async function pruefeCode(_: LoginZustand, form: FormData): Promise<LoginZustand> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const code = String(form.get("code") ?? "").replace(/\D/g, "");
  if (code.length !== 6) return { schritt: "code", email, fehler: "Der Code hat 6 Ziffern." };

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
  if (error) return { schritt: "code", email, fehler: "Der Code stimmt nicht oder ist abgelaufen." };
  redirect("/");
}

export async function abmelden() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

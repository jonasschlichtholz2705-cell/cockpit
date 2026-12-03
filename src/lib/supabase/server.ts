import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabasePublishableKey, supabaseUrl } from "./env";
import type { Database } from "./types";

// Supabase auf dem Server (Server Components, Route Handler, Server Actions)
// im Namen des angemeldeten Nutzers. Rechte regelt Row Level Security.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(supabaseUrl(), supabasePublishableKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // In Server Components kann man keine Cookies setzen.
          // Das ist ok: src/proxy.ts frischt die Sitzung bei jeder Anfrage auf.
        }
      },
    },
  });
}

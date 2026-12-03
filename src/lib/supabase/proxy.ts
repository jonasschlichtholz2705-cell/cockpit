import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Seiten, die ohne Anmeldung erreichbar sind
const OEFFENTLICH = ["/login", "/auth/callback"];

// Frischt die Supabase-Sitzung (Cookies) bei jeder Anfrage auf und schickt
// nicht Angemeldete zur Anmeldung.
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response; // noch nicht eingerichtet

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Nichts zwischen createServerClient und getClaims() einbauen.
  const { data } = await supabase.auth.getClaims();
  const angemeldet = Boolean(data?.claims?.sub);
  const pfad = request.nextUrl.pathname;
  const oeffentlich = OEFFENTLICH.some((p) => pfad === p || pfad.startsWith(p + "/"));

  if (!angemeldet && !oeffentlich) {
    const ziel = request.nextUrl.clone();
    ziel.pathname = "/login";
    ziel.search = "";
    const umleitung = NextResponse.redirect(ziel);
    response.cookies.getAll().forEach((c) => umleitung.cookies.set(c));
    return umleitung;
  }

  return response;
}

import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/proxy';
export async function proxy(request: NextRequest) {
 // This exact API authenticates the bearer token and owner in its route handler.
 // All other pages retain the existing cookie authentication.
 if (request.nextUrl.pathname === '/api/command-center') return NextResponse.next();
 return updateSession(request);
}
export const config = { matcher: ['/((?!_next/static|_next/image|icons/|ocr/|favicon.ico|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'] };

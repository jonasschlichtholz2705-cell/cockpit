import type { Metadata } from "next";
import { LoginFormular } from "./formular";

export const metadata: Metadata = { title: "Anmelden · Cockpit" };

export default function LoginSeite() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-12">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-[#e0443a]">Cockpit</p>
        <h1 className="mt-1 text-2xl font-semibold">Anmelden</h1>
        <p className="mt-2 text-muted">Gib deine E-Mail ein. Du bekommst einen 6-stelligen Code und bleibst danach angemeldet.</p>
      </div>
      <div className="rounded-2xl border border-line bg-card p-5 shadow-sm">
        <LoginFormular />
      </div>
    </main>
  );
}

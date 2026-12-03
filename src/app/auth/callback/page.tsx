import type { Metadata } from "next";
import { Anmeldung } from "./anmeldung";

export const metadata: Metadata = { title: "Anmelden … · Cockpit" };

export default function Callback() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-4 py-12">
      <Anmeldung />
    </main>
  );
}

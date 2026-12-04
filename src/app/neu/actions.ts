"use server";
import { updateTag } from "next/cache";
import { ladeIch } from "@/lib/ich";

// Zwischenspeicher sofort leeren (Elite Call, Team-App und PraeLux neu laden)
export async function neuLaden() {
  const { ich } = await ladeIch();
  if (!ich) return;
  updateTag("cockpit");
  updateTag("praelux");
}

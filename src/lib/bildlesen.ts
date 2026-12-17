import { liesPraelux, type Fund } from "@/lib/befoerderung";

// Liest Abrechnungen aus einem PraeLux-Screenshot. Läuft komplett im Browser, das Bild verlässt das Gerät nicht.
async function leinwand(bild: Blob, faktor: number) {
  const b = await createImageBitmap(bild), f = Math.min(faktor, 5000 / b.width), c = document.createElement("canvas");
  c.width = Math.round(b.width * f); c.height = Math.round(b.height * f);
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.imageSmoothingQuality = "high"; x.drawImage(b, 0, 0, c.width, c.height); b.close();
  // dunkle Ansicht umkehren: die Erkennung braucht dunkle Schrift auf hellem Grund
  const d = x.getImageData(0, 0, c.width, c.height); let s = 0, n = 0;
  for (let i = 0; i < d.data.length; i += 4 * 97) { s += d.data[i] + d.data[i + 1] + d.data[i + 2]; n += 3; }
  if (s / n < 110) { for (let i = 0; i < d.data.length; i += 4) for (let k = 0; k < 3; k++) d.data[i + k] = 255 - d.data[i + k]; x.putImageData(d, 0, 0); }
  return c;
}

export async function liesBilder(bilder: Blob[]): Promise<Fund> {
  const { createWorker, PSM } = await import("tesseract.js");
  const w = await createWorker("eng", 1, { workerPath: "/ocr/worker.min.js", corePath: "/ocr/kern", langPath: "/ocr", workerBlobURL: false });
  try {
    await w.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
    const texte: string[] = [];
    let fund: Fund = { zeilen: [], unklar: [], summe: null };
    for (const bild of bilder) {
      // erst in Originalgröße; was nicht aufgeht, noch einmal vergrößert bzw. verkleinert
      for (const f of [1, 2, 0.6]) {
        texte.push((await w.recognize(await leinwand(bild, f))).data.text);
        const einzeln = liesPraelux(texte.at(-1)!);
        fund = liesPraelux(texte.join("\n"));
        if (einzeln.zeilen.length && !fund.unklar.length) break;
      }
    }
    return fund;
  } finally { await w.terminate(); }
}

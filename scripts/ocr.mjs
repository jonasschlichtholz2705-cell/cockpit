// Legt die Texterkennung (Tesseract) nach public/ocr, damit sie von der eigenen Adresse lädt. Läuft vor dev und build.
import { cpSync, mkdirSync } from "node:fs";
mkdirSync("public/ocr/kern", { recursive: true });
cpSync("node_modules/tesseract.js/dist/worker.min.js", "public/ocr/worker.min.js");
for (const v of ["lstm", "simd-lstm", "relaxedsimd-lstm"]) cpSync(`node_modules/tesseract.js-core/tesseract-core-${v}.wasm.js`, `public/ocr/kern/tesseract-core-${v}.wasm.js`);
cpSync("node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz", "public/ocr/eng.traineddata.gz");

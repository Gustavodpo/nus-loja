// Copia o WASM do MediaPipe (detecção de rosto do provador virtual) para
// /public/provador/wasm, para ser servido pelo próprio site. Roda antes do
// build e do dev; a pasta de destino fica fora do git.
import { cpSync, existsSync, mkdirSync } from "node:fs";

const origem = "node_modules/@mediapipe/tasks-vision/wasm";
const destino = "public/provador/wasm";

if (!existsSync(origem)) {
  console.warn(`[provador] ${origem} não encontrado; pulei a cópia do WASM.`);
} else {
  mkdirSync(destino, { recursive: true });
  for (const f of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]) {
    cpSync(`${origem}/${f}`, `${destino}/${f}`);
  }
  console.log("[provador] WASM do MediaPipe copiado para", destino);
}

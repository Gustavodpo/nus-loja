/**
 * Modelo 3D (GLB) de cada produto, em /public/modelos. Os arquivos mantêm a
 * numeração com que chegaram (solis-1.glb etc.).
 */
const ARQUIVO: Record<string, string> = {
  "solis-gatinho": "solis-1",
  "solis-oval-caramelo": "solis-2",
  "solis-oval-preto": "solis-3",
  "solis-borboleta": "solis-4",
  "aurora-hexagonal-azul": "aurora-1",
  "aurora-hexagonal-nude": "aurora-2",
  "aurora-hexagonal-preto": "aurora-3",
  "aurora-quadrado": "aurora-4",
  "aurora-retangular": "aurora-5",
  "vanguard-branco": "vanguard-1",
  "vanguard-preto": "vanguard-2",
};

export const MODELOS_3D: Record<string, string> = Object.fromEntries(
  Object.entries(ARQUIVO).map(([slug, f]) => [slug, `/modelos/${f}.glb`]),
);

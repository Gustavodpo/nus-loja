/**
 * Modelos 3D (GLB em /public/modelos) por produto, enviados pelo Thyago.
 * Quando o produto tem modelo, a galeria abre no visualizador 3D (girar e dar zoom).
 */
const SLUGS = ["solis-1", "solis-2", "solis-3", "solis-4", "aurora-1", "aurora-2", "aurora-3", "aurora-4", "aurora-5", "vanguard-1", "vanguard-2"];
export const MODELOS_3D: Record<string, string> = Object.fromEntries(SLUGS.map((s) => [s, `/modelos/${s}.glb`]));

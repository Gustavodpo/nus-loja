/**
 * Medidas reais de cada armação (mm), tiradas dos catálogos do fornecedor
 * (Califa, pasta "Catalogo DEZ-26"): código, largura total da frente, altura
 * da lente e comprimento da haste. O provador virtual usa isso para pôr cada
 * modelo 3D no tamanho de verdade no rosto.
 *
 * Largura da frente: 2 × lente + ponte + 15 mm de aro. Calibrado em 01/12 com
 * o teste real do Gusta (Solis Gatinho no rosto, lado a lado com o provador):
 * o óculos de verdade mede ~133 mm de frente, não 142.
 *
 * confianca: "alta" = mesmo formato, cores e proporção da foto oficial;
 * "media" = formato bem parecido, falta confirmar o código com o fornecedor.
 */
export type Medida = {
  codigo: string;
  tamanho: string; // como vem gravado na haste: lente□ponte-haste
  largura: number; // largura total da frente
  alturaLente: number;
  haste: number;
  confianca: "alta" | "media";
};

/** Por arquivo GLB (ver src/data/modelos3d.ts). */
export const MEDIDAS: Record<string, Medida> = {
  "solis-1": { codigo: "RM0823", tamanho: "50□18-144", largura: 133, alturaLente: 42, haste: 144, confianca: "media" }, // Gatinho
  "solis-2": { codigo: "RM0801-BS", tamanho: "51□21-146", largura: 138, alturaLente: 32, haste: 146, confianca: "alta" }, // Oval caramelo
  "solis-3": { codigo: "RM0801-BS", tamanho: "51□21-146", largura: 138, alturaLente: 32, haste: 146, confianca: "alta" }, // Oval preto
  "aurora-1": { codigo: "RM0890", tamanho: "50□21-141", largura: 136, alturaLente: 43, haste: 141, confianca: "alta" }, // Hexagonal azul
  "aurora-2": { codigo: "RM0890", tamanho: "50□21-141", largura: 136, alturaLente: 43, haste: 141, confianca: "alta" }, // Hexagonal nude
  "aurora-3": { codigo: "RM0890", tamanho: "50□21-141", largura: 136, alturaLente: 43, haste: 141, confianca: "alta" }, // Hexagonal preto
  "aurora-4": { codigo: "RM0661", tamanho: "50□22-152", largura: 137, alturaLente: 40, haste: 152, confianca: "media" }, // Quadrado
  "aurora-5": { codigo: "RM0852", tamanho: "52□18-147", largura: 137, alturaLente: 42, haste: 147, confianca: "alta" }, // Retangular
  "vanguard-1": { codigo: "F X6025", tamanho: "50□23-130", largura: 138, alturaLente: 50, haste: 130, confianca: "alta" }, // Branco
  "vanguard-2": { codigo: "F X6025", tamanho: "50□23-130", largura: 138, alturaLente: 50, haste: 130, confianca: "alta" }, // Preto
  // solis-4 (Borboleta): ainda sem código achado no catálogo; fica no tamanho do 3D.
};

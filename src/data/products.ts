import type { Colecao, Linha } from "@/config/store";

/**
 * Catálogo da loja (fonte da verdade dos produtos: nomes, coleções e fotos).
 * O Supabase guarda só os pedidos. As fotos ficam em
 * /public/produtos. Trocar pelas fotos oficiais quando chegarem
 * (mesmo nome de arquivo = nada mais muda).
 *
 * PENDENTE: proteção UV e medidas (lente/ponte/haste) de cada modelo.
 */
export type Product = {
  slug: string;
  /** Nome da coleção/modelo (ex.: "Solis"). */
  nome: string;
  /** Número dentro da coleção (ex.: "1"). */
  variante?: string;
  /** Coleção (define o preço "de/por" em src/config/store.ts). */
  colecao?: Colecao;
  linha: Linha;
  formato: string;
  armacao: string;
  lente: string;
  descricao: string;
  /** Caminho da foto principal em /public. */
  imagem: string;
  /** Foto alternativa (lateral), opcional. */
  imagemAlt?: string;
  /** Cores para a bolinha (swatch). */
  cor: string;
  cor2?: string;
  /** Sobrescreve o preço da linha, se definido. */
  precoOverride?: number | null;
  protecaoUV?: string | null;
  medidas?: string | null;
  ativo: boolean;
  ordem: number;
};

const img = (f: string) => `/produtos/${f}.jpg`;

export const PRODUCTS: Product[] = [
  // Coleção Solis
  { slug: "solis-1", nome: "Solis", variante: "1", colecao: "solis", linha: "casual", formato: "Gatinho", armacao: "Marrom translúcido", lente: "Marrom", cor: "#B8642C", imagem: img("05-ambar"), descricao: "Gatinho fino em acetato marrom translúcido com lente marrom.", ativo: true, ordem: 1 },
  { slug: "solis-2", nome: "Solis", variante: "2", colecao: "solis", linha: "casual", formato: "Oval", armacao: "Caramelo translúcido", lente: "Marrom", cor: "#C0682A", imagem: img("04-mel"), descricao: "Oval curvado em acetato caramelo com rebites na frente. Clima de fim de tarde.", ativo: true, ordem: 2 },
  { slug: "solis-3", nome: "Solis", variante: "3", colecao: "solis", linha: "casual", formato: "Oval", armacao: "Preto brilho", lente: "Fumê", cor: "#141414", imagem: img("02-noite"), descricao: "Oval de linhas suaves, frente encorpada e haste reta.", ativo: true, ordem: 3 },
  { slug: "solis-4", nome: "Solis", variante: "4", colecao: "solis", linha: "casual", formato: "Gatinho", armacao: "Preto com detalhe metálico", lente: "Degradê fumê", cor: "#1C1612", imagem: img("03-diva"), descricao: "Gatinho amplo com lente degradê e detalhe metálico nas hastes.", ativo: true, ordem: 4 },
  // Coleção Aurora
  { slug: "aurora-1", nome: "Aurora", variante: "1", colecao: "aurora", linha: "casual", formato: "Redondo", armacao: "Azul translúcido, hastes tartaruga", lente: "Fumê", cor: "#2F6FB5", cor2: "#6B4426", imagem: img("06-mare"), descricao: "Frente azul translúcida com hastes tartaruga. O mais colorido da coleção.", ativo: true, ordem: 5 },
  { slug: "aurora-2", nome: "Aurora", variante: "2", colecao: "aurora", linha: "casual", formato: "Redondo", armacao: "Nude translúcido, hastes tartaruga", lente: "Marrom", cor: "#D9C6B4", cor2: "#6B4426", imagem: img("11-aurora-2"), imagemAlt: img("11-aurora-2-lateral"), descricao: "Frente nude translúcida com hastes tartaruga e lente marrom.", ativo: true, ordem: 6 },
  { slug: "aurora-3", nome: "Aurora", variante: "3", colecao: "aurora", linha: "casual", formato: "Hexagonal", armacao: "Preto brilho", lente: "Fumê", cor: "#141414", imagem: img("01-hexa"), descricao: "Hexagonal com rebites na frente. O preto que vai com tudo.", ativo: true, ordem: 7 },
  { slug: "aurora-4", nome: "Aurora", variante: "4", colecao: "aurora", linha: "casual", formato: "Quadrado", armacao: "Preto brilho", lente: "Fumê", cor: "#0E0E0E", imagem: img("12-aurora-4"), imagemAlt: img("12-aurora-4-lateral"), descricao: "Quadrado de cantos suaves em preto brilho, com rebites em losango.", ativo: true, ordem: 8 },
  { slug: "aurora-5", nome: "Aurora", variante: "5", colecao: "aurora", linha: "casual", formato: "Quadrado", armacao: "Transparente", lente: "Fumê", cor: "#E7E7E2", imagem: img("07-cristal"), descricao: "Quadrado em acetato cristal. Leve, limpo e com lente escura.", ativo: true, ordem: 9 },
  // Coleção Vanguard (esportivo)
  { slug: "vanguard-1", nome: "Vanguard", variante: "1", colecao: "vanguard", linha: "esportivo", formato: "Máscara", armacao: "Branco com rosa", lente: "Espelhada multicolor", cor: "#F4F4F2", cor2: "#FF4FB0", imagem: img("10-pulse-neon"), descricao: "Branco com detalhes rosa e lente espelhada multicolor. Impossível passar batido.", ativo: true, ordem: 10 },
  { slug: "vanguard-2", nome: "Vanguard", variante: "2", colecao: "vanguard", linha: "esportivo", formato: "Máscara", armacao: "Preto fosco", lente: "Espelhada escura", cor: "#1A1A1A", imagem: img("08-pulse-preto"), imagemAlt: img("08-pulse-preto-lateral"), descricao: "Máscara esportiva de lente única, frente vazada e haste longa.", ativo: true, ordem: 11 },
  { slug: "vanguard-3", nome: "Vanguard", variante: "3", colecao: "vanguard", linha: "esportivo", formato: "Máscara", armacao: "Grafite", lente: "Espelhada escura", cor: "#8A8F96", imagem: img("09-pulse-grafite"), imagemAlt: img("09-pulse-grafite-lateral"), descricao: "Máscara esportiva de lente única em armação grafite.", ativo: true, ordem: 12 },
];

/** Slugs antigos (antes das coleções) → novos, para redirecionar links já compartilhados. */
export const SLUGS_ANTIGOS: Record<string, string> = {
  ambar: "solis-1", mel: "solis-2", noite: "solis-3", diva: "solis-4",
  mare: "aurora-1", hexa: "aurora-3", cristal: "aurora-5",
  "pulse-neon": "vanguard-1", "pulse-preto": "vanguard-2", "pulse-grafite": "vanguard-3",
};

export const FORMATOS = ["Gatinho", "Oval", "Redondo", "Hexagonal", "Quadrado", "Máscara"] as const;

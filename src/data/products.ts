import type { Linha } from "@/config/store";

/**
 * Catálogo base (seed). Usado quando o Supabase não está configurado e
 * como fonte do seed SQL em supabase/seed.sql. As fotos ficam em
 * /public/produtos. Trocar pelas fotos oficiais quando chegarem
 * (mesmo nome de arquivo = nada mais muda).
 *
 * PENDENTE: proteção UV e medidas (lente/ponte/haste) de cada modelo.
 */
export type Product = {
  slug: string;
  /** Nome do modelo (ex.: "Pulse"). */
  nome: string;
  /** Variação de cor quando o modelo tem família (ex.: "Neon"). */
  variante?: string;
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
  { slug: "hexa", nome: "Hexa", linha: "casual", formato: "Hexagonal", armacao: "Preto brilho", lente: "Fumê", cor: "#141414", imagem: img("01-hexa"), descricao: "Hexagonal com rebites na frente. O preto que vai com tudo.", ativo: true, ordem: 1 },
  { slug: "noite", nome: "Noite", linha: "casual", formato: "Oval", armacao: "Preto brilho", lente: "Fumê", cor: "#141414", imagem: img("02-noite"), descricao: "Oval de linhas suaves, frente encorpada e haste reta.", ativo: true, ordem: 2 },
  { slug: "diva", nome: "Diva", linha: "casual", formato: "Gatinho", armacao: "Preto com detalhe dourado", lente: "Degradê fumê", cor: "#141414", imagem: img("03-diva"), descricao: "Gatinho amplo com lente degradê e detalhe metálico nas hastes.", ativo: true, ordem: 3 },
  { slug: "mel", nome: "Mel", linha: "casual", formato: "Oval", armacao: "Caramelo translúcido", lente: "Marrom", cor: "#B9652A", imagem: img("04-mel"), descricao: "Oval curvado em acetato caramelo. Lente marrom, clima de fim de tarde.", ativo: true, ordem: 4 },
  { slug: "ambar", nome: "Âmbar", linha: "casual", formato: "Gatinho", armacao: "Âmbar translúcido", lente: "Marrom", cor: "#C27A3E", imagem: img("05-ambar"), descricao: "Gatinho fino em âmbar translúcido com lente marrom.", ativo: true, ordem: 5 },
  { slug: "mare", nome: "Maré", linha: "casual", formato: "Redondo", armacao: "Azul translúcido, hastes tartaruga", lente: "Fumê", cor: "#2F6FB5", cor2: "#6B4426", imagem: img("06-mare"), descricao: "Frente azul translúcida com hastes tartaruga. O mais colorido da linha.", ativo: true, ordem: 6 },
  { slug: "cristal", nome: "Cristal", linha: "casual", formato: "Quadrado", armacao: "Transparente", lente: "Fumê", cor: "#E7E7E2", imagem: img("07-cristal"), descricao: "Quadrado em acetato cristal. Leve, limpo e com lente escura.", ativo: true, ordem: 7 },
  { slug: "pulse-preto", nome: "Pulse", variante: "Preto", linha: "esportivo", formato: "Máscara", armacao: "Preto fosco", lente: "Espelhada escura", cor: "#1A1A1A", imagem: img("08-pulse-preto"), imagemAlt: img("08-pulse-preto-lateral"), descricao: "Máscara esportiva de lente única, frente vazada e haste longa.", ativo: true, ordem: 8 },
  { slug: "pulse-grafite", nome: "Pulse", variante: "Grafite", linha: "esportivo", formato: "Máscara", armacao: "Grafite", lente: "Espelhada escura", cor: "#8A8F96", imagem: img("09-pulse-grafite"), imagemAlt: img("09-pulse-grafite-lateral"), descricao: "Máscara esportiva de lente única em armação grafite.", ativo: true, ordem: 9 },
  { slug: "pulse-neon", nome: "Pulse", variante: "Neon", linha: "esportivo", formato: "Máscara", armacao: "Branco com rosa", lente: "Espelhada multicolor", cor: "#F4F4F2", cor2: "#FF4FB0", imagem: img("10-pulse-neon"), descricao: "Branco com detalhes rosa e lente espelhada multicolor. Impossível passar batido.", ativo: true, ordem: 10 },
];

export const FORMATOS = ["Gatinho", "Oval", "Redondo", "Hexagonal", "Quadrado", "Máscara"] as const;

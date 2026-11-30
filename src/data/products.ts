import type { Colecao, Linha } from "@/config/store";

/**
 * Catálogo da loja (fonte da verdade dos produtos: nomes, coleções e fotos).
 * O Supabase guarda só os pedidos. As fotos ficam em
 * /public/produtos. Trocar pelas fotos oficiais quando chegarem
 * (mesmo nome de arquivo = nada mais muda).
 *
 * Lentes: policarbonato UV400 em todos (src/config/store.ts → lentes).
 * PENDENTE: medidas (lente/ponte/haste) de cada modelo.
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
  /** Unidades disponíveis agora (calculado em src/lib/estoque.ts). undefined = sem controle. */
  estoque?: number;
  ativo: boolean;
  ordem: number;
};

const img = (f: string) => `/produtos/v3/${f}.jpg`;

export const PRODUCTS: Product[] = [
  // Coleção Solis
  { slug: "solis-oval-caramelo", nome: "Solis Oval", variante: "Caramelo", colecao: "solis", linha: "casual", formato: "Oval", armacao: "Caramelo translúcido", lente: "Marrom", cor: "#B8642C", imagem: img("solis-oval-caramelo"), imagemAlt: img("solis-oval-caramelo-lateral"), descricao: "Oval fino em acetato caramelo translúcido, com rebites duplos na frente e lente marrom.", ativo: true, ordem: 1 },
  { slug: "solis-oval-preto", nome: "Solis Oval", variante: "Preto", colecao: "solis", linha: "casual", formato: "Oval", armacao: "Preto brilho", lente: "Fumê", cor: "#141414", imagem: img("solis-oval-preto"), imagemAlt: img("solis-oval-preto-lateral"), descricao: "Oval fino em preto brilho, com rebites duplos na frente e lente fumê.", ativo: true, ordem: 2 },
  { slug: "solis-gatinho", nome: "Solis Gatinho", colecao: "solis", linha: "casual", formato: "Gatinho", armacao: "Caramelo translúcido", lente: "Marrom", cor: "#C0682A", imagem: img("solis-gatinho"), imagemAlt: img("solis-gatinho-lateral"), descricao: "Gatinho de linhas retas em acetato caramelo, com lente marrom.", ativo: true, ordem: 3 },
  { slug: "solis-borboleta", nome: "Solis Borboleta", colecao: "solis", linha: "casual", formato: "Borboleta", armacao: "Fumê translúcido com detalhe metálico", lente: "Fumê", cor: "#4A4440", imagem: img("solis-borboleta"), imagemAlt: img("solis-borboleta-lateral"), descricao: "Borboleta amplo em acetato fumê translúcido, com detalhe metálico nas hastes.", ativo: true, ordem: 4 },
  // Coleção Aurora
  { slug: "aurora-hexagonal-preto", nome: "Aurora Hexagonal", variante: "Preto", colecao: "aurora", linha: "casual", formato: "Hexagonal", armacao: "Preto brilho", lente: "Fumê", cor: "#141414", imagem: img("aurora-hexagonal-preto"), imagemAlt: img("aurora-hexagonal-preto-lateral"), descricao: "Hexagonal com ponte recortada e rebites na frente. O preto que vai com tudo.", ativo: true, ordem: 5 },
  { slug: "aurora-hexagonal-nude", nome: "Aurora Hexagonal", variante: "Nude", colecao: "aurora", linha: "casual", formato: "Hexagonal", armacao: "Nude translúcido, hastes tartaruga", lente: "Marrom", cor: "#D9C6B4", cor2: "#6B4426", imagem: img("aurora-hexagonal-nude"), imagemAlt: img("aurora-hexagonal-nude-lateral"), descricao: "Hexagonal nude translúcido com hastes tartaruga e lente marrom.", ativo: true, ordem: 6 },
  { slug: "aurora-hexagonal-azul", nome: "Aurora Hexagonal", variante: "Azul", colecao: "aurora", linha: "casual", formato: "Hexagonal", armacao: "Azul translúcido, hastes tartaruga", lente: "Fumê", cor: "#2F6FB5", cor2: "#6B4426", imagem: img("aurora-hexagonal-azul"), imagemAlt: img("aurora-hexagonal-azul-lateral"), descricao: "Hexagonal azul translúcido com hastes tartaruga. O mais colorido da coleção.", ativo: true, ordem: 7 },
  { slug: "aurora-quadrado", nome: "Aurora Quadrado", colecao: "aurora", linha: "casual", formato: "Quadrado", armacao: "Preto brilho", lente: "Fumê", cor: "#0E0E0E", imagem: img("aurora-quadrado"), imagemAlt: img("aurora-quadrado-lateral"), descricao: "Quadrado de cantos suaves em preto brilho, com rebites em losango.", ativo: true, ordem: 8 },
  { slug: "aurora-retangular", nome: "Aurora Retangular", colecao: "aurora", linha: "casual", formato: "Retangular", armacao: "Cristal transparente", lente: "Fumê", cor: "#E7E7E2", imagem: img("aurora-retangular"), imagemAlt: img("aurora-retangular-lateral"), descricao: "Retangular em acetato cristal. Leve, limpo e com lente escura.", ativo: true, ordem: 9 },
  // Coleção Vanguard (esportivo)
  { slug: "vanguard-branco", nome: "Vanguard", variante: "Branco", colecao: "vanguard", linha: "esportivo", formato: "Máscara", armacao: "Branco com hastes magenta", lente: "Espelhada multicolor", cor: "#F4F4F2", cor2: "#9E4F78", imagem: img("vanguard-branco"), imagemAlt: img("vanguard-branco-lateral"), descricao: "Máscara esportiva branca com detalhes rosa e lente espelhada multicolor.", ativo: true, ordem: 10 },
  { slug: "vanguard-preto", nome: "Vanguard", variante: "Preto", colecao: "vanguard", linha: "esportivo", formato: "Máscara", armacao: "Preto fosco", lente: "Fumê", cor: "#1A1A1A", imagem: img("vanguard-preto"), imagemAlt: img("vanguard-preto-lateral"), descricao: "Máscara esportiva de lente única, frente vazada e haste longa.", ativo: true, ordem: 11 },
  { slug: "vanguard-grafite", nome: "Vanguard", variante: "Grafite", colecao: "vanguard", linha: "esportivo", formato: "Máscara", armacao: "Grafite", lente: "Espelhada escura", cor: "#8A8F96", imagem: img("vanguard-grafite"), imagemAlt: img("vanguard-grafite-lateral"), descricao: "Máscara esportiva de lente única em armação grafite.", ativo: false /* fora da vitrine até ter foto no padrão (Gusta, 30/11) */, ordem: 12 },
];

/** Slugs antigos → novos, para redirecionar links já compartilhados. */
/**
 * Estoque contado pelo Gusta. A loja desconta sozinha o que for vendido
 * (pedido pago, ou aguardando pagamento há menos de 30 min) a partir de
 * ESTOQUE_CONTADO_EM. Para atualizar: troque os números e a data.
 * Modelo fora da lista = sem controle de estoque.
 */
export const ESTOQUE_CONTADO_EM = "2026-11-30T22:21:00Z";
export const ESTOQUE: Record<string, number> = {
  "solis-gatinho": 1, // Solis 1
  "solis-oval-caramelo": 2, // Solis 2
  "solis-oval-preto": 2, // Solis 3
  "solis-borboleta": 2, // Solis 4
  "aurora-hexagonal-azul": 1, // Aurora 1
  "aurora-hexagonal-nude": 0, // Aurora 2 (1 com avaria, não vender)
  "aurora-hexagonal-preto": 2, // Aurora 3
  "aurora-quadrado": 1, // Aurora 4
  "aurora-retangular": 1, // Aurora 5
  "vanguard-branco": 2, // Vanguard 1
  "vanguard-preto": 1, // Vanguard 2
  "vanguard-grafite": 0, // Vanguard 3 (fora da vitrine)
};

export const SLUGS_ANTIGOS: Record<string, string> = {
  // nomes da primeira versão
  ambar: "solis-gatinho", mel: "solis-oval-caramelo", noite: "solis-oval-preto", diva: "solis-borboleta",
  mare: "aurora-hexagonal-azul", hexa: "aurora-hexagonal-preto", cristal: "aurora-retangular",
  "pulse-neon": "vanguard-branco", "pulse-preto": "vanguard-preto", "pulse-grafite": "vanguard-preto",
  // numeração do link (29/11)
  "solis-1": "solis-gatinho", "solis-2": "solis-oval-caramelo", "solis-3": "solis-oval-preto", "solis-4": "solis-borboleta",
  "aurora-1": "aurora-hexagonal-azul", "aurora-2": "aurora-hexagonal-nude", "aurora-3": "aurora-hexagonal-preto",
  "aurora-4": "aurora-quadrado", "aurora-5": "aurora-retangular",
  "vanguard-1": "vanguard-branco", "vanguard-2": "vanguard-preto", "vanguard-3": "vanguard-preto",
};

export const FORMATOS = ["Oval", "Gatinho", "Borboleta", "Hexagonal", "Quadrado", "Retangular", "Máscara"] as const;

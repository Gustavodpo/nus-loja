/**
 * Ações sociais da NUS (página /impacto e contador de vidas impactadas).
 *
 * As ações são cadastradas em /admin/impacto (tabela public.impact_actions).
 * A lista abaixo é só a reserva: aparece se o banco não responder.
 */
export type Acao = {
  slug: string;
  titulo: string;
  /** Mês da ação, "AAAA-MM". */
  mes: string;
  local: string | null;
  parceiro: string | null;
  /** Instagram do parceiro, sem @. */
  parceiro_instagram: string | null;
  /** Quem foi atendido: "crianças", "famílias"... */
  publico: string;
  /** Quantas pessoas; soma no contador. */
  pessoas: number;
  /** true = "mais de N" (mostra o + na frente). */
  mais_de: boolean;
  resumo: string;
  /** O que foi entregue ou feito, em itens curtos. */
  entregas: string[];
  capa_url: string;
  video_url: string | null;
  /** Trecho curto e sem som que roda sozinho na home (opcional). */
  previa_url: string | null;
  publicado: boolean;
};

export const ACOES_RESERVA: Acao[] = [
  {
    slug: "craques-do-futuro",
    titulo: "Craques do Futuro",
    mes: "2026-12",
    local: "Campo do Peti",
    parceiro: "Craques do Futuro",
    parceiro_instagram: "craques_do_futuro_fnb",
    publico: "crianças",
    pessoas: 50,
    mais_de: true,
    resumo:
      "Nossa primeira ação. Uma tarde de futebol com as crianças do projeto Craques do Futuro, com presentes e panetones. Foi mais do que uma entrega de presentes: foi uma oportunidade de compartilhar amor, despertar sorrisos e levar um pouco de esperança.",
    entregas: ["Presentes", "Bolas de futebol", "Panetones"],
    capa_url: "/impacto/craques-do-futuro-capa.webp",
    video_url: null,
    previa_url: "/impacto/craques-do-futuro-previa.mp4",
    publicado: true,
  },
];

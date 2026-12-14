/**
 * Campanha da abertura da home.
 *
 * Para trocar de campanha: coloque as artes em public/campanha/<nome>/
 * (desktop 1920x960 e celular 1080x1350, com o óculos à direita no desktop),
 * troque os textos e slides abaixo e faça o deploy.
 *
 * ativa: false volta a abertura antiga com os óculos em 3D (Hero3D).
 */

export type TemaSlide = "claro" | "escuro";

export type SlideCampanha = {
  /** Arte larga (desktop). */
  desktop: string;
  /** Arte em pé (celular). */
  mobile: string;
  /** Texto alternativo da arte. */
  alt: string;
  /** Nome curto do slide (aparece na troca de slides e no destaque). */
  rotulo: string;
  /** Frase do slide, embaixo do título. */
  frase: string;
  /** claro = texto preto sobre véu bege; escuro = texto claro sobre véu preto. */
  tema: TemaSlide;
  /** Link secundário do slide (ex.: a coleção daquela arte). */
  link?: { texto: string; href: string };
};

export type Campanha = {
  ativa: boolean;
  /** Nome da coleção nova (título da página /novidades e do filtro). */
  nome: string;
  /** Linha pequena acima do título. "{n}" vira o número de modelos novos. */
  eyebrow: string;
  /** Título grande; a parte em `destaque` sai em itálico amarelo. */
  titulo: string;
  destaque: string;
  /** Botão principal. "{n}" vira o número de modelos novos. */
  cta: { texto: string; href: string };
  /** Segundos entre um slide e outro. */
  intervalo: number;
  slides: SlideCampanha[];
};

export const CAMPANHA: Campanha = {
  ativa: true,
  nome: "SUN",
  eyebrow: "Nova coleção · {n} modelos",
  titulo: "Coleção",
  destaque: "SUN",
  cta: { texto: "Ver a coleção SUN", href: "/novidades" },
  intervalo: 6,
  slides: [
    {
      desktop: "/campanha/nova-colecao/nus-solis-praia-desktop.webp",
      mobile: "/campanha/nova-colecao/nus-solis-praia-mobile.webp",
      alt: "Óculos NUS redondo tartaruga na areia da praia",
      rotulo: "Solis",
      frase: "Leve como um dia de praia.",
      tema: "claro",
      link: { texto: "Linha Solis", href: "/colecao/solis" },
    },
    {
      desktop: "/campanha/nova-colecao/nus-aurora-noir-desktop.webp",
      mobile: "/campanha/nova-colecao/nus-aurora-noir-mobile.webp",
      alt: "Óculos NUS Noir quadrado preto sobre pedra escura",
      rotulo: "Noir",
      frase: "Pra quem é diferente de propósito.",
      tema: "escuro",
      // Linha Noir ainda não existe no catálogo; quando existir, ligar:
      // link: { texto: "Linha Noir", href: "/colecao/noir" },
    },
    {
      desktop: "/campanha/nova-colecao/nus-vanguard-pista-desktop.webp",
      mobile: "/campanha/nova-colecao/nus-vanguard-pista-mobile.webp",
      alt: "Óculos NUS esportivo meio aro com lente espelhada na pista de atletismo",
      rotulo: "Vanguard",
      frase: "Feito pra correr no sol.",
      tema: "escuro",
      link: { texto: "Linha Vanguard", href: "/colecao/vanguard" },
    },
  ],
};

import type { NextConfig } from "next";
import { PRODUCTS, SLUGS_ANTIGOS } from "./src/data/products";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Linhas antigas viraram coleções (29/11/2026).
      { source: "/colecao/casual", destination: "/colecao", permanent: true },
      { source: "/colecao/esportivo", destination: "/colecao/vanguard", permanent: true },
      { source: "/provador-teste", destination: "/provador", permanent: false },
      // Nomes antigos dos modelos → nomes novos.
      // Produtos fora da vitrine levam pra coleção (temporário, volta quando reativar).
      ...PRODUCTS.filter((p) => !p.ativo).map((p) => ({ source: `/produto/${p.slug}`, destination: `/colecao/${p.colecao ?? ""}`, permanent: false })),
      ...Object.entries(SLUGS_ANTIGOS).map(([de, para]) => ({ source: `/produto/${de}`, destination: `/produto/${para}`, permanent: true })),
    ];
  },
};

export default nextConfig;

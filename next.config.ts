import type { NextConfig } from "next";
import { SLUGS_ANTIGOS } from "./src/data/products";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Linhas antigas viraram coleções (29/11/2026).
      { source: "/colecao/casual", destination: "/colecao", permanent: true },
      { source: "/colecao/esportivo", destination: "/colecao/vanguard", permanent: true },
      // Nomes antigos dos modelos → nomes novos.
      ...Object.entries(SLUGS_ANTIGOS).map(([de, para]) => ({ source: `/produto/${de}`, destination: `/produto/${para}`, permanent: true })),
    ];
  },
};

export default nextConfig;

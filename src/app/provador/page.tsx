import type { Metadata } from "next";
import { Provador } from "./Provador";

export const metadata: Metadata = {
  title: "Provador virtual",
  description: "Experimente os óculos NUS no seu rosto pela câmera do celular, no tamanho real.",
};

export default function ProvadorPage() {
  return <Provador />;
}

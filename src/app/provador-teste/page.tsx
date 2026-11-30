import type { Metadata } from "next";
import { Provador } from "./Provador";

/** Provador virtual (teste): fora da navegação da loja e fora do Google. */
export const metadata: Metadata = {
  title: "Provador virtual (teste)",
  robots: { index: false, follow: false },
};

export default function ProvadorTestePage() {
  return <Provador />;
}

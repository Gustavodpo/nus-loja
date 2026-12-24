"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const INTERVALO_S = 15;

/**
 * Atualiza o painel sozinho a cada INTERVALO_S segundos enquanto a aba está
 * aberta e visível (busca os números de novo no servidor, sem recarregar a página).
 */
export function AoVivo() {
  const router = useRouter();
  const [hora, setHora] = useState<string | null>(null);

  useEffect(() => {
    const marca = () => setHora(new Date().toLocaleTimeString("pt-BR"));
    marca();
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      router.refresh();
      marca();
    };
    const id = window.setInterval(tick, INTERVALO_S * 1000);
    const aoVoltar = () => { if (document.visibilityState === "visible") tick(); };
    document.addEventListener("visibilitychange", aoVoltar);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", aoVoltar); };
  }, [router]);

  return (
    <span className="pn-vivo" role="status" title={`Atualiza sozinho a cada ${INTERVALO_S} segundos`}>
      <i aria-hidden="true" /> Ao vivo{hora ? ` · atualizado às ${hora}` : ""}
    </span>
  );
}

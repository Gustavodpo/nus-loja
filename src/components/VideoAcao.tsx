"use client";

import Image from "next/image";
import { useState } from "react";
import { PreviaAcao } from "./PreviaAcao";

/**
 * Capa da ação, com o trecho sem som rodando por cima quando houver.
 * Com vídeo completo, vira player ao tocar (o vídeo só baixa depois do toque).
 */
export function VideoAcao({ titulo, capa, video, previa }: { titulo: string; capa: string; video: string | null; previa: string | null }) {
  const [tocando, setTocando] = useState(false);
  if (video && tocando)
    return (
      <div className="acao-midia">
        <video src={video} poster={capa} controls autoPlay playsInline aria-label={`Vídeo: ${titulo}`} />
      </div>
    );
  const classe = `acao-midia ${previa ? "com-previa" : ""}`;
  const foto = (
    <>
      <Image src={capa} alt={video ? "" : titulo} fill sizes="(min-width:900px) 420px, 92vw" unoptimized={capa.startsWith("http")} />
      {previa && <PreviaAcao src={previa} />}
    </>
  );
  if (!video) return <div className={classe}>{foto}</div>;
  return (
    <button type="button" className={classe} onClick={() => setTocando(true)} aria-label={`Assistir ao vídeo: ${titulo}`}>
      {foto}
      <span className="acao-play" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg>
        Assistir
      </span>
    </button>
  );
}

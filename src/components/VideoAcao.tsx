"use client";

import Image from "next/image";
import { useState } from "react";

/** Capa da ação; com vídeo, vira player ao tocar (o vídeo só baixa depois do toque). */
export function VideoAcao({ titulo, capa, video }: { titulo: string; capa: string; video: string | null }) {
  const [tocando, setTocando] = useState(false);
  if (video && tocando)
    return (
      <div className="acao-midia">
        <video src={video} poster={capa} controls autoPlay playsInline aria-label={`Vídeo: ${titulo}`} />
      </div>
    );
  const foto = <Image src={capa} alt={video ? "" : titulo} fill sizes="(min-width:900px) 420px, 92vw" unoptimized={capa.startsWith("http")} />;
  if (!video) return <div className="acao-midia">{foto}</div>;
  return (
    <button type="button" className="acao-midia" onClick={() => setTocando(true)} aria-label={`Assistir ao vídeo: ${titulo}`}>
      {foto}
      <span className="acao-play" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg>
        Assistir
      </span>
    </button>
  );
}

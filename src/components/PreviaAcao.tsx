"use client";

import { useEffect, useRef, useState } from "react";

/** Onde cada trecho parou, para continuar do mesmo ponto ao ir da home para /impacto. */
const posicao = new Map<string, number>();

/** Trecho sem som da ação: só baixa e roda quando chega na tela; pausa ao sair. */
export function PreviaAcao({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [tocando, setTocando] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      // play() pode ser recusado (economia de bateria): aí fica a foto de capa.
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.25 });
    io.observe(v);
    const guardar = () => posicao.set(src, v.currentTime);
    v.addEventListener("timeupdate", guardar);
    return () => {
      io.disconnect();
      v.removeEventListener("timeupdate", guardar);
    };
  }, [src]);

  return (
    <video ref={ref} src={src} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
      onLoadedMetadata={(e) => { e.currentTarget.currentTime = posicao.get(src) ?? 0; }}
      onPlaying={() => setTocando(true)} style={{ opacity: tocando ? 1 : 0, transition: "opacity .6s" }} />
  );
}

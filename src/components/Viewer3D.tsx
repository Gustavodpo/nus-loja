"use client";

import { createElement, useEffect, useState } from "react";

/** Visualizador 3D (model-viewer do Google), carregado só no navegador. */
export function Viewer3D({ src, alt, poster }: { src: string; alt: string; poster?: string }) {
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    let vivo = true;
    import("@google/model-viewer").then(() => vivo && setPronto(true)).catch(() => {});
    return () => {
      vivo = false;
    };
  }, []);

  return (
    <div className="v3d">
      {pronto &&
        createElement("model-viewer", {
          src,
          alt,
          poster,
          "camera-controls": true,
          "auto-rotate": true,
          "auto-rotate-delay": "800",
          "rotation-per-second": "24deg",
          "interaction-prompt": "none",
          "shadow-intensity": "0.9",
          "shadow-softness": "0.8",
          exposure: "1.05",
          "environment-image": "neutral",
          "camera-orbit": "-25deg 78deg auto",
          "min-camera-orbit": "auto auto 0.18m",
          "touch-action": "pan-y",
          loading: "eager",
          style: { width: "100%", height: "100%", background: "transparent" },
        })}
      <span className="v3d-hint">Arraste pra girar · pinça ou scroll pra zoom</span>
    </div>
  );
}

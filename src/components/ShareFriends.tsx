"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";

/** "A corrente": indicar amigos pelo WhatsApp, compartilhar (celular) ou copiar o link. */
export function ShareFriends({ url, label = "Indicar 5 amigos" }: { url: string; label?: string }) {
  const [copiado, setCopiado] = useState(false);
  const [podeCompartilhar, setPodeCompartilhar] = useState(false);
  const texto = `Oi, irmão! Vem conhecer esse projeto comigo: a NUS. NUS de Jesus, que se entregou por inteiro por nós, e SUN, o sol, fonte de vida e luz. Parte dos lucros vai pra caridade. Seja luz. Seja entrega. Seja NUS!

${url}`;

  useEffect(() => {
    setPodeCompartilhar(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  return (
    <div className="hero-ctas">
      <a className="btn btn-sun" href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener">
        {label} <Icon name="arrow" />
      </a>
      {podeCompartilhar && (
        <button
          className="btn btn-line"
          style={{ borderColor: "currentColor" }}
          onClick={async () => {
            try {
              await navigator.share({ title: "NUS", text: texto });
            } catch {
              /* cancelado */
            }
          }}
        >
          Compartilhar
        </button>
      )}
      <button
        className="btn btn-line"
        style={{ borderColor: "currentColor" }}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopiado(true);
            setTimeout(() => setCopiado(false), 2000);
          } catch {
            /* sem clipboard */
          }
        }}
      >
        {copiado ? "Link copiado!" : "Copiar link"}
      </button>
    </div>
  );
}

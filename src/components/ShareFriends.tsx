"use client";

import { useState } from "react";
import { Icon } from "./icons";

/** "A corrente": indicar 5 amigos pelo WhatsApp ou copiar o link. */
export function ShareFriends({ url }: { url: string }) {
  const [copiado, setCopiado] = useState(false);
  const texto = `Conheci a NUS ☀ Um projeto que nasceu da entrega: NUS de Jesus, que se entregou por nós, e SUN, o sol, fonte de vida e luz. Parte dos lucros vai pra caridade. Dá uma olhada: ${url}`;
  return (
    <div className="hero-ctas">
      <a className="btn btn-sun" href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener">
        Indicar 5 amigos <Icon name="arrow" />
      </a>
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

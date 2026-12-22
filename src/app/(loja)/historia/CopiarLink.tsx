"use client";

import { useState } from "react";

export function CopiarLink({ url }: { url: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* sem clipboard */
    }
  }

  return (
    <>
      <button type="button" className="chain-btn-secondary" aria-live="polite" onClick={copiar}>
        {copiado ? "LINK COPIADO!" : "COPIAR LINK"}
      </button>
      <span className={`toast-inline ${copiado ? "show" : ""}`} aria-hidden="true">Link copiado!</span>
    </>
  );
}

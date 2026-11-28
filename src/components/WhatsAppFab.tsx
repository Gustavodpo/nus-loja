"use client";

import { useEffect, useState } from "react";
import { STORE } from "@/config/store";

const CHAVE = "nus-wa-balao-fechado";

/** Botão flutuante do WhatsApp do suporte, com um balão que aparece uma vez por visita. */
export function WhatsAppFab() {
  const [balao, setBalao] = useState(false);

  useEffect(() => {
    let fechado = false;
    try {
      fechado = sessionStorage.getItem(CHAVE) === "1";
    } catch {}
    if (fechado) return;
    const t = setTimeout(() => setBalao(true), 6000);
    return () => clearTimeout(t);
  }, []);

  if (!STORE.whatsapp) return null;

  const fechar = () => {
    setBalao(false);
    try {
      sessionStorage.setItem(CHAVE, "1");
    } catch {}
  };

  const href = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(STORE.whatsappMensagem)}`;

  return (
    <div className="wa-fab">
      {balao && (
        <div className="wa-balao" role="status">
          <button className="wa-x" onClick={fechar} aria-label="Fechar">×</button>
          <b>Dúvidas? Entre em contato</b>
          <span>Fala com a gente no WhatsApp, a gente responde rapidinho.</span>
          <a href={href} target="_blank" rel="noopener" onClick={fechar}>Chamar no WhatsApp</a>
        </div>
      )}
      <a className="wa-btn" href={href} target="_blank" rel="noopener" aria-label="Falar com o suporte no WhatsApp" onClick={fechar}>
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" fill="currentColor">
          <path d="M16.04 3C8.86 3 3.04 8.82 3.04 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.95 12.95 0 0 0 16.04 29C23.22 29 29 23.18 29 16S23.22 3 16.04 3Zm0 23.6c-2.03 0-4.02-.55-5.75-1.58l-.41-.25-3.96 1.04 1.06-3.86-.27-.4A10.57 10.57 0 0 1 5.4 16c0-5.86 4.77-10.62 10.64-10.62S26.66 10.14 26.66 16c0 5.87-4.76 10.6-10.62 10.6Zm5.83-7.94c-.32-.16-1.89-.93-2.18-1.04-.29-.1-.5-.16-.72.16-.21.32-.82 1.04-1 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.58-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.77.33 1.36.52 1.83.67.77.24 1.47.21 2.02.13.62-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z"/>
        </svg>
      </a>
    </div>
  );
}

"use client";

import { useState } from "react";
import { urlDeEnvio } from "./actions";

const LIMITE = 50 * 1024 * 1024;

/** Envia o arquivo direto do navegador para o Storage e guarda o endereço no formulário. */
export function Arquivo({ nome, rotulo, accept, inicial }: { nome: string; rotulo: string; accept: string; inicial: string }) {
  const [url, setUrl] = useState(inicial);
  const [msg, setMsg] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(input: HTMLInputElement) {
    const f = input.files?.[0];
    if (!f) return;
    if (!accept.split(",").includes(f.type)) return setMsg("Formato não aceito. Vídeo em MP4; capa em JPG, PNG ou WebP.");
    if (f.size > LIMITE) return setMsg(`Arquivo com ${Math.round(f.size / 1048576)} MB. O limite é 50 MB: exporte em 720p e tente de novo.`);
    setEnviando(true);
    setMsg("Enviando…");
    try {
      const r = await urlDeEnvio(f.type);
      const { createClient } = await import("@supabase/supabase-js");
      const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
      const { error } = await sb.storage.from(r.bucket).uploadToSignedUrl(r.path, r.token, f, { contentType: f.type });
      if (error) throw error;
      setUrl(r.publicUrl);
      setMsg("Enviado. Falta salvar a ação.");
    } catch (e) {
      console.error("[impacto] envio falhou:", e);
      setMsg("Não deu pra enviar. Tente de novo.");
    } finally {
      setEnviando(false);
      input.value = "";
    }
  }

  return (
    <div className="adm-campo">
      <label htmlFor={`arq-${nome}`}>{rotulo}</label>
      <input id={`arq-${nome}`} type="file" required={nome === "capa_url" && !url} accept={accept} disabled={enviando} onChange={(e) => enviar(e.currentTarget)} />
      <input type="hidden" name={nome} value={url} />
      <small role="status">
        {msg || (url ? "Arquivo atual mantido se você não trocar." : "Nenhum arquivo ainda.")}{" "}
        {url && <a href={url} target="_blank" rel="noopener">Ver arquivo</a>}{" "}
        {url && nome !== "capa_url" && <button type="button" onClick={() => { setUrl(""); setMsg("Vídeo tirado. Falta salvar a ação."); }}>Tirar vídeo</button>}
      </small>
    </div>
  );
}

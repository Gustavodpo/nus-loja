"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";

/** Formulário de troca de senha do admin logado (Supabase Auth). */
export function TrocarSenha() {
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return <p className="dev-note">Supabase não configurado.</p>;

  return (
    <form
      style={{ display: "grid", gap: 12, maxWidth: 420 }}
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const senha = String(fd.get("senha"));
        if (senha.length < 8) return setMsg({ ok: false, t: "Use pelo menos 8 caracteres." });
        if (senha !== String(fd.get("confirma"))) return setMsg({ ok: false, t: "As duas senhas não são iguais." });
        setLoading(true);
        setMsg(null);
        const { error } = await createBrowserClient(url, key).auth.updateUser({ password: senha });
        setLoading(false);
        if (error) return setMsg({ ok: false, t: error.message.includes("different") ? "A senha nova precisa ser diferente da atual." : "Não deu pra trocar a senha. Tente de novo." });
        form.reset();
        setMsg({ ok: true, t: "Senha trocada. Use a nova no próximo login." });
      }}
    >
      {msg && <div className="form-err" role={msg.ok ? "status" : "alert"} style={msg.ok ? { background: "rgba(252,212,8,.28)", color: "var(--ink)" } : undefined}>{msg.t}</div>}
      <div className="field"><input id="senha" name="senha" type="password" required autoComplete="new-password" minLength={8} /><label htmlFor="senha">Senha nova</label></div>
      <div className="field"><input id="confirma" name="confirma" type="password" required autoComplete="new-password" minLength={8} /><label htmlFor="confirma">Repita a senha nova</label></div>
      <button className="btn btn-ink block" disabled={loading}>{loading ? "Salvando…" : "Trocar senha"}</button>
    </form>
  );
}

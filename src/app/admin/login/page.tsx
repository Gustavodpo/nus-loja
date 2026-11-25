"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/icons";

/**
 * Login do admin (Supabase Auth, e-mail e senha).
 * Crie o usuário em Supabase > Authentication > Users e coloque o e-mail em ADMIN_EMAILS.
 */
export default function Login() {
  const router = useRouter();
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return (
    <main className="wrap" style={{ maxWidth: 420, paddingBlock: 80 }}>
      <Logo style={{ height: 40, marginBottom: 28 }} />
      <h1 className="h2" style={{ fontSize: 40, margin: "0 0 20px" }}>Admin</h1>
      {!url || !key ? (
        <p className="dev-note">Supabase não configurado. Em `npm run dev` o /admin abre direto, sem login.</p>
      ) : (
        <form
          style={{ display: "grid", gap: 12 }}
          onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            setErro(null);
            const fd = new FormData(e.currentTarget);
            const { error } = await createBrowserClient(url, key).auth.signInWithPassword({
              email: String(fd.get("email")), password: String(fd.get("senha")),
            });
            setLoading(false);
            if (error) return setErro("E-mail ou senha incorretos.");
            router.push("/admin");
            router.refresh();
          }}
        >
          {erro && <div className="form-err">{erro}</div>}
          <div className="field"><input id="email" name="email" type="email" required autoComplete="email" /><label htmlFor="email">E-mail</label></div>
          <div className="field"><input id="senha" name="senha" type="password" required autoComplete="current-password" /><label htmlFor="senha">Senha</label></div>
          <button className="btn btn-ink block" disabled={loading}>{loading ? "Entrando…" : "Entrar"}</button>
        </form>
      )}
    </main>
  );
}

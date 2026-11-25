import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { env } from "@/lib/env";

/** Cliente Supabase com a sessão do usuário (cookies). Usado no /admin. */
export async function supabaseSession() {
  const store = await cookies();
  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // chamado de um Server Component: o refresh é feito no middleware
        }
      },
    },
  });
}

/** Retorna o e-mail do admin logado, ou null se não for admin. */
export async function adminAtual(): Promise<string | null> {
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    // Sem Supabase: libera o admin só no `npm run dev`, para testar localmente.
    return process.env.NODE_ENV === "development" ? "dev@local" : null;
  }
  const sb = await supabaseSession();
  const { data } = await sb.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (!email) return null;
  return env.adminEmails.includes(email) ? email : null;
}

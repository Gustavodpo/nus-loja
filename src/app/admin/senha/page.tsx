import { redirect } from "next/navigation";
import { adminAtual } from "@/lib/supabase/server";
import { AdminHeader } from "../AdminHeader";
import { TrocarSenha } from "./TrocarSenha";

export const dynamic = "force-dynamic";
export const metadata = { title: "Trocar senha", robots: { index: false } };

export default async function Senha() {
  const email = await adminAtual();
  if (!email) redirect("/admin/login");
  return (
    <>
      <AdminHeader email={email} atual="/admin/senha" />
      <main className="wrap adm">
        <h1 className="h2" style={{ margin: "0 0 8px" }}>Trocar senha</h1>
        <p style={{ color: "var(--muted)", margin: "0 0 18px" }}>Conta {email}. A senha nova vale já no próximo login.</p>
        <TrocarSenha />
      </main>
    </>
  );
}

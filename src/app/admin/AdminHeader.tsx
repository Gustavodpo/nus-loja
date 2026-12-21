import Link from "next/link";
import { Logo } from "@/components/icons";
import { Sair } from "./Sair";

const LINKS = [
  { href: "/admin", t: "Pedidos" },
  { href: "/admin/venda", t: "Registrar venda" },
  { href: "/admin/estoque", t: "Estoque" },
  { href: "/admin/painel", t: "Painel" },
  { href: "/admin/cupons", t: "Cupons" },
];

/** Cabeçalho comum do admin (não sai na impressão). */
export function AdminHeader({ email, atual }: { email: string; atual: string }) {
  return (
    <header className="ck-head no-print">
      <div className="wrap">
        <Link href="/"><Logo /></Link>
        <span className="secure" style={{ gap: 12, flexWrap: "wrap" }}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} style={{ fontWeight: l.href === atual ? 700 : 500, textDecoration: l.href === atual ? "underline" : "none" }}>{l.t}</Link>
          ))}
          <span style={{ color: "var(--muted)" }}>{email}</span> <Sair />
        </span>
      </div>
    </header>
  );
}

import Link from "next/link";
import { Logo } from "@/components/icons";
import { Sair } from "./Sair";

const ABAS = [
  { href: "/admin", label: "Pedidos" },
  { href: "/admin/painel", label: "Painel" },
  { href: "/admin/cupons", label: "Cupons" },
] as const;

/** Cabeçalho do admin com as abas. */
export function AdminNav({ atual, email }: { atual: (typeof ABAS)[number]["href"]; email: string }) {
  return (
    <header className="ck-head">
      <div className="wrap">
        <Link href="/"><Logo /></Link>
        <span className="secure">
          {ABAS.map((a) => (
            <span key={a.href}>
              <Link href={a.href} style={{ fontWeight: 600, textDecoration: a.href === atual ? "underline" : undefined, textUnderlineOffset: 4 }}>{a.label}</Link>{" · "}
            </span>
          ))}
          {email} · <Sair />
        </span>
      </div>
    </header>
  );
}

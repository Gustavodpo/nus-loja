import Link from "next/link";
import { Icon, Logo } from "@/components/icons";
import { WhatsAppFab } from "@/components/WhatsAppFab";

/** Checkout e pedido: cabeçalho enxuto, sem menu, como no mockup. */
export default function CompraLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="ck-head">
        <div className="wrap">
          <Link href="/" aria-label="Voltar pra loja"><Logo /></Link>
          <span className="secure"><Icon name="lock" />Compra segura</span>
        </div>
      </header>
      {children}
      <WhatsAppFab />
    </>
  );
}

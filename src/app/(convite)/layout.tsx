import Link from "next/link";
import { Logo } from "@/components/icons";

/** Página aberta pelo QR code do óculos: só a marca, sem loja. */
export default function ConviteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="ck-head">
        <div className="wrap" style={{ justifyContent: "center" }}>
          <Link href="/" aria-label="NUS"><Logo /></Link>
        </div>
      </header>
      {children}
    </>
  );
}

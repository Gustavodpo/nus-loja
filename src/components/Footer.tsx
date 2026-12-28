import Link from "next/link";
import { STORE } from "@/config/store";
import { Logo } from "./icons";
import { Newsletter } from "./Newsletter";

export function Footer() {
  return (
    <footer className="ft">
      <div className="wrap">
        <div className="ft-top">
          <div>
            <h4>Lançamentos e cupons</h4>
            <p style={{ margin: 0, color: "var(--paper)", fontSize: 18, maxWidth: "30ch" }}>
              Entre na lista e fique sabendo primeiro dos próximos modelos.
            </p>
            <Newsletter />
          </div>
          <div>
            <h4>Loja</h4>
            <ul>
              <li><Link href="/colecao">Todos os modelos</Link></li>
              <li><Link href="/historia">Nossa história</Link></li>
              <li><Link href="/impacto">Vidas impactadas</Link></li>
              <li><Link href="/colecao/solis">Coleção Solis</Link></li>
              <li><Link href="/colecao/aurora">Coleção Aurora</Link></li>
              <li><Link href="/colecao/vanguard">Coleção Vanguard</Link></li>
              <li><Link href="/colecao/noir">Coleção Noir</Link></li>
              {STORE.instagram && <li><a href={`https://instagram.com/${STORE.instagram}`} target="_blank" rel="noopener">Instagram @{STORE.instagram}</a></li>}
            </ul>
          </div>
          <div>
            <h4>Ajuda</h4>
            <ul>
              <li><Link href="/ajuda#envio">Envio e prazos</Link></li>
              <li><Link href="/ajuda#trocas">Trocas e devoluções</Link></li>
              <li><Link href="/ajuda#cuidados">Como cuidar do seu óculos</Link></li>
              <li><Link href="/ajuda#contato">Fale com a gente</Link></li>
            </ul>
          </div>
          <div>
            <h4>Pagamento</h4>
            <div className="pay-icons">
              {["PIX", "VISA", "MASTER", "ELO", "AMEX"].map((b) => <span key={b}>{b}</span>)}
            </div>
            <p style={{ fontSize: 12.5, margin: "14px 0 0" }}>Processado com segurança pela Asaas.</p>
          </div>
        </div>
        <div className="ft-logo"><Logo /></div>
        <div className="ft-bottom">
          <span>© {new Date().getFullYear()} NUS Óculos. CNPJ {STORE.cnpj}.</span>
          <span>{STORE.assinatura}</span>
        </div>
      </div>
    </footer>
  );
}

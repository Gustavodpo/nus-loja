import { Historia } from "@/components/Historia";
import { Sun } from "@/components/icons";
import { ShareFriends } from "@/components/ShareFriends";
import { STORE } from "@/config/store";
import { env } from "@/lib/env";

/**
 * Destino do QR code impresso no óculos (ex.: nus.com.br/convite).
 * Por decisão do time, aqui NÃO aparecem os modelos: só a história e o
 * convite pra indicar 5 amigos.
 */
export const metadata = {
  title: "Você faz parte de algo maior",
  description: "A história da NUS e o convite pra indicar 5 amigos.",
};

export default function Convite() {
  const url = env.siteUrl.replace(/\/$/, "") + "/convite";
  return (
    <main className="view">
      <section className="col-hero wrap" style={{ paddingBottom: 48 }}>
        <div className="eyebrow">Obrigado por fazer parte</div>
        <h1 className="display">Você faz parte de algo <span className="serif">maior</span><Sun style={{ width: ".5em", color: "var(--sun-deep)", marginLeft: ".08em" }} /></h1>
        <p>Esse óculos carrega uma história. Ela começou em 2019, e agora você faz parte do primeiro capítulo.</p>
      </section>
      <div className="wrap"><Historia /></div>
      <section className="mani" style={{ marginTop: 64 }}>
        <Sun className="bigsun" />
        <div className="wrap">
          <div className="eyebrow" style={{ color: "#7E776B" }}>A corrente</div>
          <h2 className="display">Indique <em>5 amigos.</em></h2>
          <p>Pense em cinco pessoas que você gostaria que fizessem parte dessa história e mande pra elas.</p>
          <ShareFriends url={url} />
          <p style={{ fontSize: 14 }}>{STORE.assinatura} · <a href={`https://instagram.com/${STORE.instagram}`} style={{ color: "var(--sun)" }}>@{STORE.instagram}</a></p>
        </div>
      </section>
    </main>
  );
}

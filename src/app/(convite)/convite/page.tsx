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
  title: "Seu NUS tem uma história",
  description: "A história da NUS e o convite pra indicar 5 amigos.",
};

export default function Convite() {
  const url = env.siteUrl.replace(/\/$/, "") + "/convite";
  return (
    <main className="view">
      <section className="col-hero wrap" style={{ paddingBottom: 48 }}>
        <div className="eyebrow">Obrigado por escolher a NUS</div>
        <h1 className="display">Você faz parte de algo <span className="serif">maior</span><Sun style={{ width: ".5em", color: "var(--sun-deep)", marginLeft: ".08em" }} /></h1>
        <p>Esse óculos carrega uma história de entrega. Cada NUS ajuda a levar luz pra mais gente, porque parte dos lucros vai pra caridade.</p>
      </section>
      <div className="wrap"><Historia /></div>
      <section className="mani" style={{ marginTop: 64 }}>
        <Sun className="bigsun" />
        <div className="wrap">
          <div className="eyebrow" style={{ color: "#7E776B" }}>A corrente</div>
          <h2 className="display">Passe a <em>luz adiante.</em></h2>
          <p>Indique a NUS pra 5 amigos. Quanto mais gente faz parte, maior o impacto.</p>
          <ShareFriends url={url} />
          <p style={{ fontSize: 14 }}>{STORE.assinatura} · <a href={`https://instagram.com/${STORE.instagram}`} style={{ color: "var(--sun)" }}>@{STORE.instagram}</a></p>
        </div>
      </section>
    </main>
  );
}

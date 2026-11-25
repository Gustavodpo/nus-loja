import { STORE } from "@/config/store";
import { Sun } from "./icons";

/**
 * A história da NUS (texto base: mensagem do fundador e página "Primeiros NUS").
 * Usada em /historia (loja) e /convite (página do QR code no óculos).
 */
export function Historia() {
  return (
    <div className="story">
      <section className="story-block">
        <div className="eyebrow">A história</div>
        <h2 className="h2">Nasceu no coração. <span className="serif">Em 2019.</span></h2>
        <p>A NUS é uma ideia que nasceu em 2019 e foi amadurecendo com calma até sair do papel. Uma marca de óculos com propósito.</p>
      </section>

      <section className="story-block">
        <div className="eyebrow">O nome</div>
        <h2 className="h2">Duas ideias. <span className="serif">Uma essência.</span></h2>
        <div className="story-names">
          <div>
            <b className="display">NUS</b>
            <p>Porque Jesus se entregou por inteiro por nós, sem guardar nada para si.</p>
          </div>
          <div>
            <b className="display">SUN <Sun /></b>
            <p>Porque o sol é fonte de vida e luz.</p>
          </div>
        </div>
        <p className="story-kicker">Duas palavras. Uma entrega.</p>
      </section>

      <section className="story-block">
        <div className="eyebrow">O propósito</div>
        <h2 className="h2">Começamos pelos óculos. <span className="serif">Mas vai muito além.</span></h2>
        <p>Acreditamos que a vida é feita de entrega e que podemos fazer a diferença na vida uns dos outros. Por isso, parte dos lucros de cada óculos vai para instituições de caridade.</p>
        <p className="story-kicker">{STORE.assinatura}</p>
      </section>
    </div>
  );
}

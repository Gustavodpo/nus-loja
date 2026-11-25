import { STORE } from "@/config/store";

export const metadata = { title: "Ajuda" };

/** PENDENTE: textos finais (prazos reais, política de troca revisada, contatos). */
export default function Ajuda() {
  return (
    <section className="wrap legal">
      <div className="eyebrow">Ajuda</div>
      <h1 className="display">Tudo sobre seu pedido</h1>

      <h2 id="envio">Envio e prazos</h2>
      <p>Todos os pedidos saem de {STORE.origemEnvio} pelos Correios, com frete grátis pra qualquer lugar do Brasil. Você recebe em até {STORE.prazoEntregaDias} dias depois da confirmação do pagamento, e mandamos o código de rastreio por e-mail.</p>

      <h2 id="trocas">Trocas e devoluções</h2>
      <p>Você tem {STORE.diasTroca} dias, contados a partir do recebimento, pra trocar ou devolver. O óculos precisa estar sem marcas de uso e na embalagem original. Fale com a gente pelo contato abaixo que mandamos as instruções de envio.</p>

      <h2 id="cuidados">Como cuidar do seu óculos</h2>
      <p>Limpe com flanela seca ou levemente úmida. Evite deixar no painel do carro e guarde sempre com as lentes pra cima.</p>

      <h2 id="contato">Fale com a gente</h2>
      <p>
        {STORE.whatsapp ? <>WhatsApp: <a href={`https://wa.me/${STORE.whatsapp}`}>{STORE.whatsapp}</a><br /></> : null}
        {STORE.email ? <>E-mail: <a href={`mailto:${STORE.email}`}>{STORE.email}</a></> : null}
        {!STORE.whatsapp && !STORE.email && "Contatos em breve."}
      </p>
    </section>
  );
}

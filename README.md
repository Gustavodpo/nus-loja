 BORA LA!!! JESUS SALVA # NUS · loja v0

Loja própria da NUS (óculos de sol). Primeira versão funcional, construída a partir do
mockup aprovado (`site/mockup-v1` na pasta do projeto).

**Stack:** Next.js 15 (App Router) + TypeScript + Tailwind v4 · Supabase (Postgres + Auth) ·
Asaas (Pix + cartão) atrás de uma camada `PaymentProvider` · deploy na Netlify.

## Rodar local em 1 minuto

```bash
npm install
cp .env.example .env.local   # pode deixar tudo vazio
npm run dev                  # http://localhost:3000
```

Sem nenhuma variável configurada, a loja já funciona de ponta a ponta:

- catálogo vem de `src/data/products.ts`;
- pagamento é **simulado** (`PAYMENT_PROVIDER=mock`): o Pix mostra um botão "Simular pagamento";
  cartão aprova sempre, exceto número terminado em `0000` (recusa);
- pedidos ficam em memória (somem ao reiniciar);
- `/admin` abre sem login (só em `npm run dev`).

## O que tem na v0

| Rota | O que faz |
|---|---|
| `/` | Home: hero com o sol nascendo, linhas Casual/Esportivo, mais pedidos, manifesto, por formato |
| `/colecao`, `/colecao/casual`, `/colecao/esportivo` | Grade com filtro por formato (`?formato=Oval`) |
| `/produto/[slug]` | Galeria com zoom, cores da família Pulse, quantidade, botão fixo no celular, JSON-LD |
| Sacola (gaveta) | localStorage, badge no header |
| `/checkout` | Uma página: contato, CEP com ViaCEP, Pix ou cartão com parcelas |
| `/pedido/[id]` | QR Pix + copia e cola, contador, atualiza sozinho quando paga; status do pedido |
| `/admin` | Lista de pedidos, filtro por status, mudar status e salvar código de rastreio |
| `/historia` | A história da marca (NUS/SUN, propósito, caridade) |
| `/convite` | Destino do QR code no óculos: só a história + "Passe a luz adiante" (indicar 5 amigos) (WhatsApp/copiar link), sem modelos |
| `/ajuda` | Envio, trocas, cuidados, contato (textos provisórios) |
| `POST /api/checkout` | Valida (zod, CPF), **recalcula o preço no servidor**, cria pedido e cobrança |
| `GET /api/pedidos/[id]` | Status (usado pelo polling do Pix) |
| `POST /api/webhooks/asaas` | Confirma pagamento (valida o token `asaas-access-token`) |

## Onde mexer

```
src/
  config/store.ts        ← preços, modo de preço, parcelas, desconto Pix, dias de troca, contatos
  data/products.ts       ← catálogo base (seed) e fotos
  lib/
    payments/            ← camada de pagamento
      types.ts             interface PaymentProvider
      asaas.ts             implementação Asaas (API v3)
      mock.ts              simulador
      index.ts             escolhe pelo PAYMENT_PROVIDER
    orders.ts            ← pedidos (Supabase, ou memória sem Supabase)
    catalog.ts           ← produtos (Supabase, ou seed local)
    pricing.ts           ← cálculo de totais (fonte da verdade do valor cobrado)
    supabase/            ← clientes Supabase (service role e sessão do admin)
  components/            ← UI (Header, CartDrawer, Checkout, ProductDetail...)
  app/
    (loja)/              ← páginas com header/rodapé da loja
    (compra)/            ← checkout e pedido, com header enxuto
    admin/               ← painel
    api/                 ← rotas de servidor
  app/globals.css        ← CSS do mockup portado (classes .btn, .card, .pdp...)
  app/icon.svg           ← favicon (sol amarelo no quadrado preto)
public/marca/            ← logo oficial em SVG (nus.svg, sol.svg), usada como máscara CSS:
                           .logo e .sun pintam na cor do texto (currentColor)
supabase/
  schema.sql             ← tabelas products, orders, order_items (RLS ligado)
  seed.sql               ← os 10 modelos
```

### Preço configurável

Em `src/config/store.ts`:

```ts
modoPreco: "por-linha",            // ou "unico"
precos: { casual: 129, esportivo: 149 },
precoUnico: 129,
parcelasMax: 3,
descontoPixPct: 0,
```

O site inteiro (cards, produto, sacola, checkout, textos da home) lê daqui, e o
`/api/checkout` recalcula o total com esses valores. Um produto pode ter preço próprio
com `preco_override` no banco.

### Sobre o CSS

O visual é 1:1 com o mockup. Para não perder fidelidade, o CSS do mockup foi portado como
classes semânticas em `globals.css`. Tailwind está disponível (utilities) para telas novas;
o preflight está desligado de propósito. shadcn/ui não foi instalado na v0 (não havia
componente que precisasse); dá pra adicionar com `npx shadcn@latest init` quando o admin crescer.

## Colocar no ar

### 1. Supabase

1. Crie um projeto (região São Paulo).
2. SQL Editor: rode `supabase/schema.sql` e depois `supabase/seed.sql`.
3. Authentication > Users > *Add user*: crie o usuário do admin (e-mail + senha).
4. Project Settings > API: copie URL, `anon` key e `service_role` key.

### 2. Asaas

1. Para testar: crie uma conta em **sandbox.asaas.com** (não precisa CNPJ) e gere a chave de API.
2. `PAYMENT_PROVIDER=asaas`, `ASAAS_ENV=sandbox`, `ASAAS_API_KEY=...`.
3. Integrações > Webhooks: URL `https://SEU-SITE/api/webhooks/asaas`, defina um token e
   coloque o mesmo valor em `ASAAS_WEBHOOK_TOKEN`. Eventos: `PAYMENT_CONFIRMED`,
   `PAYMENT_RECEIVED`, `PAYMENT_OVERDUE`, `PAYMENT_REFUNDED`.
4. No sandbox, pague o Pix pelo painel do Asaas (cobrança > "Confirmar pagamento") e
   use os cartões de teste da documentação.
5. Produção: troque para a chave da conta real e `ASAAS_ENV=production`.

### 3. Netlify

1. *Add new site* > importe o repositório. O `netlify.toml` já está pronto (Next.js é detectado sozinho).
2. Site configuration > Environment variables: todas as do `.env.example`.
3. Deploy.
4. Domínio: **sejanus.com.br** (registrado na Hostinger). DNS: `A @ 75.2.60.5` e `CNAME www sejanus.netlify.app`.
   `NEXT_PUBLIC_SITE_URL=https://sejanus.com.br` no contexto production. Webhook do Asaas: `https://sejanus.com.br/api/webhooks/asaas`.

> Em produção **é obrigatório** configurar o Supabase: sem ele os pedidos ficam em memória
> e se perdem entre as funções serverless.

## Segurança

- O valor cobrado é sempre recalculado no servidor a partir do catálogo e da config.
- Tabelas com RLS ligado e sem policies públicas: só o servidor (service role) acessa.
- Dados do cartão vão direto do servidor para o Asaas e não são salvos nem logados.
  Próximo passo recomendado: tokenizar o cartão no navegador para que o número nem passe
  pelo nosso servidor.
- Webhook só é aceito com o token configurado.
- `/admin` exige login no Supabase **e** e-mail na lista `ADMIN_EMAILS`.

## Pendências

Veja [PENDENCIAS.md](./PENDENCIAS.md).

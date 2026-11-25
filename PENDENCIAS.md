# O que falta para a v1

## Do time NUS (informações)

| Item | Onde entra | Hoje está |
|---|---|---|
| Preço final (129/149 ou 129 único) | `src/config/store.ts` → `modoPreco`, `precos`, `precoUnico` | 129 casual / 149 esportivo |
| Número de parcelas sem juros | `src/config/store.ts` → `parcelasMax` | 3x |
| Desconto no Pix (%) | `src/config/store.ts` → `descontoPixPct` | 0% (sem desconto) |
| Proteção UV de cada modelo | coluna `protecao_uv` (ou `protecaoUV` no seed) | "a confirmar com o fornecedor" |
| Medidas (lente, ponte, haste) | coluna `medidas` | "a confirmar" |
| Fotos oficiais (Caique: chegam na semana de 25/11) | `public/produtos/` (mesmo nome de arquivo) | fotos tratadas do catálogo |
| CNPJ e e-mail de contato | `src/config/store.ts` → `cnpj`, `email` | "a definir" |
| Confirmar WhatsApp oficial | `src/config/store.ts` → `whatsapp` | 5564992378836 (tirado da página "Primeiros NUS") |
| Nomes e preços: a página "Primeiros NUS" usa coleções Solis/Vanguard/Aurora (R$139,99/159,99/149,99); o site usa os nomes do catálogo (Hexa, Diva, Pulse...) e 129/149 | `src/data/products.ts` e `src/config/store.ts` | nomes e preços do catálogo |
| O que vem na caixa (case, flanela?) | `src/components/ProductDetail.tsx` | "a definir" |
| Prazo de postagem e política de troca final | `src/app/(loja)/ajuda/page.tsx` | texto provisório |
| Conta Asaas (Caique, CPF) + chave sandbox | variáveis no Netlify | modo simulado |
| Domínio | Netlify | — |

## Do código (próximos passos sugeridos)

- **Ideia do Caique (futuro, não construir agora):** cashback solidário. Depois da compra, aparece um valor e o cliente escolhe para qual instituição quer doar (com opções na tela), fazendo um Pix. Aumenta a experiência e o impacto da marca. Precisa definir instituições, valor e como o repasse é feito.
- QR code do óculos: apontar para `https://SEU-DOMINIO/convite` (só história + indicar 5 amigos, sem modelos). Gerar o QR quando o domínio estiver definido.

- E-mail/WhatsApp transacional (pedido recebido, pago, enviado com rastreio). Ex.: Resend.
- Tokenização do cartão no navegador (o número não passa pelo nosso servidor).
- Estoque por produto (hoje não há controle).
- Cupons de desconto (o mockup tinha o campo; ficou fora da v0).
- Newsletter: hoje só confirma na tela; ligar numa tabela ou ferramenta de e-mail.
- Integração com Melhor Envio / SuperFrete para gerar etiqueta a partir do admin.
- Upload de fotos e edição de produtos pelo admin (Supabase Storage).
- Analytics (GA4 / Meta Pixel) e política de privacidade (LGPD).

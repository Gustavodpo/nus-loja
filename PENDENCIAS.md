# O que falta para a v1

## Do time NUS (informações)

| Item | Onde entra | Hoje está |
|---|---|---|
| Preço final (129/149 ou 129 único) | `src/config/store.ts` → `modoPreco`, `precos`, `precoUnico` | 129 casual / 149 esportivo |
| Número de parcelas sem juros | `src/config/store.ts` → `parcelasMax` | 3x |
| Desconto no Pix (%) | `src/config/store.ts` → `descontoPixPct` | 0% (sem desconto) |
| Proteção UV de cada modelo | coluna `protecao_uv` (ou `protecaoUV` no seed) | "a confirmar com o fornecedor" |
| Medidas (lente, ponte, haste) | coluna `medidas` | "a confirmar" |
| Logo em vetor (SVG) | `public/marca/` (hoje máscaras PNG `nus-mask.png`, `sun-mask.png`) | PNG |
| Fotos oficiais | `public/produtos/` (mesmo nome de arquivo) | fotos tratadas do catálogo |
| CNPJ, WhatsApp e e-mail de contato | `src/config/store.ts` → `cnpj`, `whatsapp`, `email` | "a definir" |
| O que vem na caixa (case, flanela?) | `src/components/ProductDetail.tsx` | "a definir" |
| Prazo de postagem e política de troca final | `src/app/(loja)/ajuda/page.tsx` | texto provisório |
| Conta Asaas (Caique, CPF) + chave sandbox | variáveis no Netlify | modo simulado |
| Domínio | Netlify | — |

## Do código (próximos passos sugeridos)

- E-mail/WhatsApp transacional (pedido recebido, pago, enviado com rastreio). Ex.: Resend.
- Tokenização do cartão no navegador (o número não passa pelo nosso servidor).
- Estoque por produto (hoje não há controle).
- Cupons de desconto (o mockup tinha o campo; ficou fora da v0).
- Newsletter: hoje só confirma na tela; ligar numa tabela ou ferramenta de e-mail.
- Integração com Melhor Envio / SuperFrete para gerar etiqueta a partir do admin.
- Upload de fotos e edição de produtos pelo admin (Supabase Storage).
- Analytics (GA4 / Meta Pixel) e política de privacidade (LGPD).

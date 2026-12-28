-- =====================================================================
-- NUS · esquema do banco (Supabase / Postgres)
-- Rode no Supabase: SQL Editor > New query > cole este arquivo > Run.
-- Depois rode supabase/seed.sql para cadastrar os 10 modelos.
-- =====================================================================

create extension if not exists pgcrypto;

-- Produtos -------------------------------------------------------------
create table if not exists public.products (
  id              uuid primary key default gen_random_uuid(),
  slug            text unique not null,
  nome            text not null,
  variante        text,
  linha           text not null check (linha in ('casual', 'esportivo')),
  formato         text not null,
  armacao         text not null,
  lente           text not null,
  descricao       text not null default '',
  imagem          text not null,          -- caminho em /public ou URL do Storage
  imagem_alt      text,
  cor             text not null default '#121212',
  cor2            text,
  preco_override  numeric(10,2),          -- null = usa o preço da linha (src/config/store.ts)
  protecao_uv     text,                   -- PENDENTE: ex. "UV400"
  medidas         text,                   -- PENDENTE: ex. "Lente 52 · Ponte 18 · Haste 145 mm"
  ativo           boolean not null default true,
  ordem           int not null default 0,
  created_at      timestamptz not null default now()
);

-- Pedidos ----------------------------------------------------------------
create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  numero            bigint generated always as identity unique,   -- exibido como NUS-0001
  status            text not null default 'aguardando_pagamento'
                    check (status in ('aguardando_pagamento','pago','enviado','entregue','cancelado','recusado','expirado')),
  metodo            text not null check (metodo in ('pix','cartao')),
  parcelas          int not null default 1,
  subtotal          numeric(10,2) not null,
  desconto          numeric(10,2) not null default 0,
  total             numeric(10,2) not null,
  nome              text not null,
  email             text not null,
  telefone          text not null,
  cpf               text not null,
  endereco          jsonb not null,       -- {cep, rua, numero, complemento, bairro, cidade, uf}
  payment_provider  text,
  payment_id        text,
  pix_payload       text,
  pix_qr            text,                 -- PNG em base64 vindo do gateway
  pix_expira_em     timestamptz,
  rastreio          text,
  created_at        timestamptz not null default now(),
  paid_at           timestamptz,
  shipped_at        timestamptz
);
create index if not exists orders_payment_id_idx on public.orders (payment_id);
create index if not exists orders_status_idx on public.orders (status);

create table if not exists public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  slug        text not null,
  nome        text not null,
  qtd         int not null check (qtd > 0),
  preco_unit  numeric(10,2) not null
);
create index if not exists order_items_order_idx on public.order_items (order_id);

-- Segurança ------------------------------------------------------------
-- RLS ligado e SEM policies públicas: só o servidor (service role) lê/escreve.
-- O navegador nunca acessa essas tabelas direto.
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- Cupons de desconto (criados pelo /admin/cupons) ------------------------
create table if not exists public.coupons (
  codigo          text primary key check (codigo = upper(codigo) and codigo ~ '^[A-Z0-9_-]{3,30}$'),
  pct             numeric(5,2) not null check (pct > 0 and pct <= 90),
  ativo           boolean not null default true,
  primeira_compra boolean not null default false,   -- só CPF sem pedido pago
  created_at      timestamptz not null default now()
);
alter table public.coupons enable row level security;
alter table public.orders add column if not exists cupom text;
create index if not exists orders_cpf_idx on public.orders (cpf);

-- Mostruários (pontos de venda físicos) e estoque por local (21/12) -------
-- canal: 'site' = entrega pelos Correios; chave do ponto (ex.: 'quintal') =
-- cliente levou na hora, sem entrega. Vendas registradas à mão no admin
-- podem ser em dinheiro ou maquininha.
alter table public.orders add column if not exists canal text not null default 'site'
  check (canal ~ '^[a-z0-9-]{2,30}$');
alter table public.orders alter column endereco drop not null;
alter table public.orders drop constraint if exists orders_metodo_check;
alter table public.orders add constraint orders_metodo_check
  check (metodo in ('pix','cartao','dinheiro','maquininha'));
create index if not exists orders_canal_idx on public.orders (canal);

-- Contagem de estoque por modelo e local (editada em /admin/estoque).
-- Disponível = qtd - vendas/reservas daquele local depois de contado_em.
create table if not exists public.stock_counts (
  slug        text not null,
  local       text not null default 'central' check (local ~ '^[a-z0-9-]{2,30}$'),
  qtd         int  not null check (qtd >= 0),
  contado_em  timestamptz not null default now(),
  primary key (slug, local)
);
alter table public.stock_counts enable row level security;

-- Painel (/admin/painel): visualizações e cliques dos óculos -------------
-- Gravado pelo /api/eventos (service role). Sem dados pessoais: só um id
-- aleatório da aba. origem = "site", "mostruario-<local>", "instagram"...
create table if not exists public.product_events (
  id          bigint generated always as identity primary key,
  slug        text,
  tipo        text not null check (tipo in ('view','clique','sacola','scan')),
  origem      text not null default 'site' check (origem ~ '^[a-z0-9-]{1,40}$'),
  sessao      text check (char_length(sessao) <= 40),
  created_at  timestamptz not null default now()
);
create index if not exists product_events_created_idx on public.product_events (created_at);
create index if not exists product_events_slug_idx on public.product_events (slug, tipo);
alter table public.product_events enable row level security;

create or replace function public.painel_eventos(desde timestamptz)
returns table (slug text, tipo text, origem text, total bigint, pessoas bigint)
language sql stable security invoker set search_path = public as $$
  select e.slug, e.tipo, e.origem, count(*)::bigint, count(distinct e.sessao)::bigint
  from public.product_events e
  where e.created_at >= desde
  group by 1, 2, 3
$$;
revoke all on function public.painel_eventos(timestamptz) from public, anon, authenticated;
grant execute on function public.painel_eventos(timestamptz) to service_role;

-- Ações sociais e contador de vidas impactadas (28/12) ---------------------
-- Cadastro em /admin/impacto; o site mostra em /impacto e na home.
create table if not exists public.impact_actions (
  slug                text primary key check (slug ~ '^[a-z0-9-]{3,80}$'),
  titulo              text not null,
  mes                 text not null check (mes ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  local               text,
  parceiro            text,
  parceiro_instagram  text,
  publico             text not null default 'pessoas',
  pessoas             int  not null check (pessoas > 0),
  mais_de             boolean not null default false,
  resumo              text not null,
  entregas            text[] not null default '{}',
  capa_url            text not null,
  video_url           text,
  previa_url          text,
  publicado           boolean not null default true,
  created_at          timestamptz not null default now()
);
alter table public.impact_actions enable row level security;

-- Capas e vídeos: leitura pública, envio só pelo admin (URL assinada no servidor).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('impacto', 'impacto', true, 52428800, array['video/mp4','image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;


-- Rodar no Supabase (SQL Editor) ANTES de publicar o PR do mostruário.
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

-- Cupom dos vendedores da Quintal (15%, qualquer compra).
insert into public.coupons (codigo, pct, ativo, primeira_compra)
values ('QUINTAL15', 15, true, false)
on conflict (codigo) do nothing;

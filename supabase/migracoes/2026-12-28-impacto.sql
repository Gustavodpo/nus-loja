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

insert into public.impact_actions
  (slug, titulo, mes, local, parceiro, parceiro_instagram, publico, pessoas, mais_de, resumo, entregas, capa_url, video_url, previa_url)
values (
  'craques-do-futuro', 'Craques do Futuro', '2026-12', 'Campo do Peti', 'Craques do Futuro', 'craques_do_futuro_fnb',
  'crianças', 50, true,
  'Nossa primeira ação. Uma tarde de futebol com as crianças do projeto Craques do Futuro, com presentes e panetones. Foi mais do que uma entrega de presentes: foi uma oportunidade de compartilhar amor, despertar sorrisos e levar um pouco de esperança.',
  array['Presentes','Bolas de futebol','Panetones'],
  '/impacto/craques-do-futuro-capa.webp', null, '/impacto/craques-do-futuro-previa.mp4'
)
on conflict (slug) do nothing;

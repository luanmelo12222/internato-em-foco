-- ============================================================================
-- INTERNATO DE BOLSO (PWA) — Schema PostgreSQL / Supabase
-- Privacidade (LGPD): NENHUM dado identificável de paciente deve ser salvo
-- neste banco. Armazena apenas protocolos clínicos e modelos em branco.
-- ============================================================================

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- ----------------------------------------------------------------------------
-- Função utilitária para manter updated_at sincronizado
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. TABELA: protocols
-- Protocolos clínicos, prescrições, exames, orientações, sinais de alarme,
-- alternativas SUS e fórmulas de dose pediátrica por peso.
-- ----------------------------------------------------------------------------
create table if not exists public.protocols (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  area text not null check (
    area in ('ubs', 'clinica', 'pediatria', 'go', 'dermato', 'upa', 'sala_vermelha')
  ),
  subarea text not null default '',
  setting text not null default 'ambulatorio' check (
    setting in ('ambulatorio', 'ps', 'enfermaria', 'sala_vermelha')
  ),
  settings text[] not null default array['ambulatorio']::text[],
  title text not null,
  cid10 text not null default '',
  recipe_type text not null default '',
  summary text not null default '',
  exams text not null default '',
  prescriptions jsonb not null default '[]'::jsonb,
  patient_guidance text not null default '',
  red_flags text not null default '',
  sus_alternative text not null default '',
  is_pediatric boolean not null default false,
  dose_formulas jsonb not null default '[]'::jsonb,
  source_file text not null default '',
  source_page integer,
  search_vector tsvector generated always as (
    setweight(to_tsvector('portuguese', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('portuguese', coalesce(cid10, '')), 'A') ||
    setweight(to_tsvector('portuguese', coalesce(subarea, '')), 'B') ||
    setweight(to_tsvector('portuguese', coalesce(summary, '')), 'C') ||
    setweight(to_tsvector('portuguese', coalesce(exams, '')), 'D')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Índices para busca instantânea em português (< 10 segundos no plantão)
create index if not exists idx_protocols_search_vector
  on public.protocols using gin (search_vector);

create index if not exists idx_protocols_title_trgm
  on public.protocols using gin (title gin_trgm_ops);

create index if not exists idx_protocols_area
  on public.protocols (area);

create index if not exists idx_protocols_setting
  on public.protocols (setting);

create index if not exists idx_protocols_settings_gin
  on public.protocols using gin (settings);

create index if not exists idx_protocols_cid10
  on public.protocols (cid10);

drop trigger if exists trg_protocols_updated_at on public.protocols;
create trigger trg_protocols_updated_at
  before update on public.protocols
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. TABELA: templates
-- Esqueletos/modelos em branco de evolução, SOAP, admissão, exame físico,
-- passagem de caso e prescrição. NUNCA salvar dados de pacientes aqui.
-- ----------------------------------------------------------------------------
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  area text not null default 'geral',
  category text not null check (
    category in ('soap', 'admissao', 'evolucao', 'passagem_caso', 'exame_fisico', 'prescricao')
  ),
  title text not null,
  body text not null,
  force_uppercase boolean not null default false,
  is_custom boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_templates_area
  on public.templates (area);

create index if not exists idx_templates_category
  on public.templates (category);

drop trigger if exists trg_templates_updated_at on public.templates;
create trigger trg_templates_updated_at
  before update on public.templates
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- Configuração pragmática para uso pessoal (single-user PWA).
-- Se ativar Supabase Auth no futuro, troque `to anon, authenticated` por
-- `to authenticated` e restrinja templates por `user_id = auth.uid()`.
-- ----------------------------------------------------------------------------
alter table public.protocols enable row level security;
alter table public.templates enable row level security;

-- Protocols: leitura aberta para o app; escrita somente via service_role (script Python)
drop policy if exists "protocols_read_all" on public.protocols;
create policy "protocols_read_all"
  on public.protocols
  for select
  to anon, authenticated
  using (true);

-- Templates: leitura e CRUD liberados para o app pessoal (sem dados de paciente)
drop policy if exists "templates_read_all" on public.templates;
create policy "templates_read_all"
  on public.templates
  for select
  to anon, authenticated
  using (true);

drop policy if exists "templates_insert_personal" on public.templates;
create policy "templates_insert_personal"
  on public.templates
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "templates_update_personal" on public.templates;
create policy "templates_update_personal"
  on public.templates
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "templates_delete_custom" on public.templates;
create policy "templates_delete_custom"
  on public.templates
  for delete
  to anon, authenticated
  using (is_custom = true);

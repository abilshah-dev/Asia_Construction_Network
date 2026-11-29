-- Начальная схема платформы.
-- Выполнить в Supabase: SQL Editor → вставить файл → Run. Затем так же supabase/seed.sql.

-- Рынок = страна. Новая страна добавляется строкой здесь и своими регионами.
create table markets (
  code text primary key,                 -- 'kg', позже 'kz', 'uz'
  name_ru text not null,
  name_ky text not null,
  currency text not null,                -- 'KGS'
  locales text[] not null default '{ru}'
);

create table regions (
  id serial primary key,
  market_code text not null references markets(code),
  slug text not null,
  name_ru text not null,
  name_ky text not null,
  unique (market_code, slug)
);

-- Категории общие для всех рынков: работы, техника, материалы.
create type category_kind as enum ('service', 'equipment', 'material');

create table categories (
  id serial primary key,
  slug text not null unique,
  kind category_kind not null,
  icon text not null default '',
  name_ru text not null,
  name_ky text not null
);

create type provider_type as enum ('brigade', 'specialist', 'equipment', 'supplier');
create type provider_status as enum ('pending', 'published', 'hidden');

-- Исполнитель: бригада, мастер, владелец техники или поставщик материалов.
create table providers (
  id uuid primary key default gen_random_uuid(),
  market_code text not null references markets(code),
  type provider_type not null,
  status provider_status not null default 'pending',
  name text not null,
  description_ru text not null default '',
  description_ky text not null default '',
  phone text not null,
  telegram_username text,
  whatsapp text,
  experience_years int,
  price_from numeric,
  price_unit_ru text,
  price_unit_ky text,
  verified boolean not null default false,
  rating numeric(2,1),
  owner_telegram_id bigint,              -- для входа через Telegram в следующих версиях
  created_at timestamptz not null default now()
);

create table provider_categories (
  provider_id uuid not null references providers(id) on delete cascade,
  category_id int not null references categories(id),
  primary key (provider_id, category_id)
);

create table provider_regions (
  provider_id uuid not null references providers(id) on delete cascade,
  region_id int not null references regions(id),
  primary key (provider_id, region_id)
);

create type request_status as enum ('new', 'in_progress', 'done', 'cancelled');

-- Заявка заказчика с сайта или из бота.
create table requests (
  id uuid primary key default gen_random_uuid(),
  market_code text not null references markets(code),
  category_id int references categories(id),
  region_id int references regions(id),
  description text not null,
  contact_name text not null,
  phone text not null,
  source text not null default 'web',    -- 'web' | 'telegram'
  status request_status not null default 'new',
  created_at timestamptz not null default now()
);

create index on providers (market_code, status);
create index on requests (market_code, status, created_at desc);

-- Безопасность: из браузера можно только читать каталог.
-- Запись (заявки, анкеты) идёт с сервера под ключом service_role, он обходит RLS.
alter table markets enable row level security;
alter table regions enable row level security;
alter table categories enable row level security;
alter table providers enable row level security;
alter table provider_categories enable row level security;
alter table provider_regions enable row level security;
alter table requests enable row level security;

create policy "public read" on markets for select using (true);
create policy "public read" on regions for select using (true);
create policy "public read" on categories for select using (true);
create policy "public read published" on providers for select using (status = 'published');
create policy "public read" on provider_categories for select using (true);
create policy "public read" on provider_regions for select using (true);
-- На requests политик чтения нет: заявки с телефонами видит только сервер и админ.

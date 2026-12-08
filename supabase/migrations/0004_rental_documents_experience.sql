-- Доработка анкеты исполнителя:
--   * раздел каталога «Аренда» (опалубка, леса, инструменты, оборудование);
--   * новые типы исполнителя: «Специалист» (прораб, инженер, сметчик) и «Аренда»;
--   * «Опыт работы» своими словами;
--   * документы (сертификаты, дипломы, техпаспорта) в закрытом хранилище, видны только модератору.
--
-- Выполнить целиком в SQL Editor, затем отдельным запросом supabase/seed.sql:
-- новые значения enum нельзя использовать в той же транзакции, где их добавили.

alter type category_kind add value if not exists 'rental' after 'equipment';
alter type provider_type add value if not exists 'engineer' after 'specialist';
alter type provider_type add value if not exists 'rental' after 'equipment';

-- Опыт работы: объекты, должности, годы. Пишет сам исполнитель, на одном языке.
alter table providers add column if not exists experience text not null default '';

-- Обёртка нужна, чтобы файл можно было выполнить повторно без ошибки.
do $$ begin
  create type document_kind as enum ('certificate', 'diploma', 'tech_passport');
exception when duplicate_object then null;
end $$;

-- Документы исполнителя. Сам файл лежит в Storage (бакет provider-documents), здесь путь к нему.
create table if not exists provider_documents (
  id uuid primary key default gen_random_uuid(),
  market_code text not null references markets(code),
  provider_id uuid not null references providers(id) on delete cascade,
  kind document_kind not null,
  storage_path text not null unique,     -- <provider_id>/<случайное имя>.<расширение>
  file_name text not null,               -- исходное имя файла у исполнителя
  mime_type text not null,
  size_bytes int not null,
  created_at timestamptz not null default now()
);

create index if not exists provider_documents_provider_idx on provider_documents (provider_id);

-- Документы содержат личные данные: ни одной политики чтения, ни одного grant для anon.
-- Работает с ними только сервер (секретный ключ) и модератор в панели Supabase.
alter table provider_documents enable row level security;
grant select, insert, update, delete on provider_documents to service_role;

-- Закрытый бакет для файлов. Публичных ссылок нет; модератор открывает файлы
-- в панели Supabase: Storage → provider-documents → папка с id исполнителя.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'provider-documents',
  'provider-documents',
  false,
  5242880, -- 5 МБ на файл
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

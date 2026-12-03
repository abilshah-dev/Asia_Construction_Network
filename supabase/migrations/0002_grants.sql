-- Доступ к таблицам через Data API (supabase-js, REST).
-- С 30.05.2026 в новых проектах Supabase таблицы в public не открываются API автоматически:
-- без этих GRANT сервер получает ошибку 42501 "permission denied", даже с секретным ключом.
-- В старых проектах эти права уже были, повторная выдача ничего не ломает.
-- Какие строки видны, по-прежнему решают политики RLS из 0001_init.sql.

-- Сервер (секретный ключ / service_role): полный доступ ко всем таблицам и счётчикам id.
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Браузер (publishable / anon ключ): только чтение каталога. requests не открываем: там телефоны заказчиков.
grant select on markets, regions, categories, providers, provider_categories, provider_regions to anon, authenticated;

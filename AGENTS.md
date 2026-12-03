<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Правила проекта

- Общение и комментарии в коде на русском.
- Все обращения к данным только через `src/lib/data.ts`. Без Supabase он отдаёт демо-данные, этот режим должен продолжать работать.
- Любой новый текст интерфейса добавлять сразу в `messages/ru.json` и `messages/ky.json`.
- Изменения схемы базы: новый файл `supabase/migrations/000N_*.sql`, старые не править. Новые таблицы с данными рынка содержат `market_code`.
- Секретный ключ Supabase (`SUPABASE_SECRET_KEY`, раньше `SUPABASE_SERVICE_ROLE_KEY`) используется только на сервере.
- Новая таблица в `public` недоступна через API без `grant`: добавлять grant для `service_role` (и `anon` только для публичного чтения) в той же миграции.
- Перед коммитом: `npm run lint` и `npm run build`.

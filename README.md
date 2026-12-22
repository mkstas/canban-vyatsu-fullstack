# Canban Vyatsu - fullstack

Fullstack канбан-приложение: backend на PHP + PostgreSQL, frontend на React + TypeScript.

## Возможности

- Регистрация, вход/выход, сессии на cookie
- Доски, колонки и карточки (CRUD)
- API интегрция прогноза погоды
- Docker-окружение для разработки
- Мониторинг работы приложения

## Стек

- **Frontend:** React 19, TypeScript, Vite, React Router
- **Backend:** PHP 8.5
- **Инфраструктура:** Docker Compose, Nginx, PHP-FPM, PostgreSQL

## Структура проекта

```text
backend/    # PHP API, роуты, контроллеры, модели, миграции
frontend/   # React SPA
docker/     # Конфигурации docker-окружения
compose.yaml
compose.monitoring.yaml
compose.logging.yaml
```

## Требования

- Docker + Docker Compose
- Make (опционально, для удобных команд)
- Node.js + npm (для запуска frontend)

## Быстрый запуск

### 1. Подготовить окружение

```bash
make init
```

Команда создаст `.env` из `.env.example` и подставит локальные `UID/GID`.
При необходимости отредактируйте `.env`.

### 2. Запустить backend в Docker

```bash
make app-build
make app-up
make composer
make migrate
```

После запуска API будет доступен на `http://127.0.0.1:8080`.

### 3. Запустить frontend

```bash
cd frontend
npm install
npm run dev
```

Vite поднимет dev-сервер по `http://127.0.0.1:5173` и проксирует запросы `/api/*` на `http://127.0.0.1:8080`.

## Полезные команды

```bash
make ps          # статус контейнеров
make logs        # логи приложения
make migrate     # применить миграции
make psql        # открыть psql в контейнере postgres
make sh          # shell в php-контейнере
make app-down    # остановить приложение
make app-clean   # остановить и удалить volumes
```

Мониторинг/логирование (опционально):

```bash
make mon-up      # Prometheus, Grafana, Alertmanager, exporters
make logs-up     # стек логирования (Graylog/OpenSearch/MongoDB)
make mon-down
make logs-down
```

## API (основные маршруты)

- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`
- `GET /users/me`
- `GET/POST/PATCH/DELETE /boards...`
- `GET/POST/PATCH/DELETE /boards/{boardId}/columns...`
- `GET/POST/PATCH/DELETE /boards/{boardId}/cards...`
- `GET /weather`

## Примечания

- Backend использует сессионную cookie-аутентификацию.
- Конфигурация backend хранится в зашифрованном виде (`enc:...`); для работы используется `backend/framework/config/config.php` и переменные окружения.

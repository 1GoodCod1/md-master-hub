# E2E и API тесты

## CI/CD

- **Pre-push** (husky): backend unit tests
- **PR Checks** (every PR): backend unit + API E2E (Supertest)
- **Playwright** (e2e-playwright.yml): API critical flow — `continue-on-error: true`, не блокирует merge. Поменять на `false` когда уверен.

---

## Playwright E2E (критический флоу)

Тестирует полный флоу: **регистрация → создание лида → букинг**.

### Запуск

```bash
# Из корня проекта
npm run e2e          # все Playwright тесты
npm run e2e:api     # только API critical flow
npm run e2e:ui      # только UI тесты
```

### Требования

- **API** должен быть запущен на `http://localhost:4000` (или `API_BASE_URL`)
- **Frontend** (для UI тестов) на `http://localhost:3000` (или `FRONTEND_BASE_URL`)

### Запуск с нуля

```bash
# Терминал 1: API
cd backend && npm run start:dev

# Терминал 2: E2E
cd md-master-hub && npm run e2e
```

В CI можно установить `CI=true` и `START_API=true` — Playwright сам поднимет API.

---

## API тесты (Supertest)

Тесты для всех эндпоинтов через NestJS in-memory app.

### Запуск

```bash
cd backend
npm run test:api    # только API e2e
npm run test:e2e    # все e2e (app + api)
```

### Требования

- `DATABASE_URL` — PostgreSQL (тестовая БД)
- Redis (локально или Docker) — при недоступности будут логи, но тесты пройдут
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` в `.env`

### Docker

```bash
cd md-master-hub
docker-compose -f docker-compose.dev.yml up -d
cd backend && npm run test:api
```

---

## Покрытие

| Группа | Файлы |
|--------|-------|
| **Critical flow** | `e2e/critical-flow.spec.ts` |
| **UI flow** | `e2e/critical-flow-ui.spec.ts` |
| **Auth** | `backend/test/api/auth.api.e2e-spec.ts` |
| **App/Health** | `backend/test/api/app.api.e2e-spec.ts` |
| **Categories** | `backend/test/api/categories.api.e2e-spec.ts` |
| **Masters** | `backend/test/api/masters.api.e2e-spec.ts` |
| **Leads** | `backend/test/api/leads.api.e2e-spec.ts` |
| **Bookings** | `backend/test/api/bookings.api.e2e-spec.ts` |
| **Reviews** | `backend/test/api/reviews.api.e2e-spec.ts` |
| **Cities** | `backend/test/api/cities.api.e2e-spec.ts` |
| **Tariffs** | `backend/test/api/tariffs.api.e2e-spec.ts` |

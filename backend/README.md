# MoldMasters API 🛠️🇲🇩

Бэкенд-платформа для маркетплейса мастеров и услуг в Молдове.
Platforma backend pentru marketplace-ul de meșteri și servicii din Moldova.

---

## 🇷🇺 Описание проекта (RU)

**MoldMasters** — это высокопроизводительное API на базе NestJS, спроектированное для обеспечения взаимодействия между клиентами и мастерами. Проект следует принципам **S.O.L.I.D** и использует паттерн **Coordinator** для декомпозиции бизнес-логики.

### 🚀 Технологический стек
- **Framework:** NestJS (Node.js 22)
- **Database:** PostgreSQL + Prisma ORM
- **Caching:** Redis + Specialized CacheService
- **Queues:** Bull (Redis-based)
- **Real-time:** Socket.io (Websockets)
- **Auth:** JWT + Passport (Access & Refresh tokens)
- **Logging:** Winston + Daily Rotate File
- **Documentation:** Swagger (OpenAPI)

### 🛠 Архитектура
Мы используем декомпозицию для обеспечения SRP (Single Responsibility Principle):
- **Query Services:** Только для чтения данных (оптимизировано).
- **Action Services:** Для изменения состояния и сложной бизнес-логики.
- **Service Coordinators:** Оркестрация вызовов между специализированными сервисами.
- **Events:** Асинхронное взаимодействие между модулями (EventEmitter2) для устранения циклических зависимостей.

---

## 🇷🇴 Descrierea Proiectului (RO)

**MoldMasters** este un API performant bazat pe NestJS, proiectat pentru a asigura interacțiunea dintre clienți și meșteri. Proiectul urmează principiile **S.O.L.I.D** și utilizează modelul **Coordinator** pentru descompunerea logicii de business.

### 🚀 Stack Tehnologic
- **Framework:** NestJS (Node.js 22)
- **Baza de date:** PostgreSQL + Prisma ORM
- **Caching:** Redis + Service Cache specializat
- **Cozi (Queues):** Bull (bazat pe Redis)
- **Real-time:** Socket.io (Websockets)
- **Autentificare:** JWT + Passport (Tokens Access & Refresh)
- **Logging:** Winston + Daily Rotate File
- **Documentație:** Swagger (OpenAPI)

---

## 🏗 Настройка и запуск (Setup)

### 🐳 С использованием Docker (Рекомендуется)
1. Убедитесь, что у вас установлен Docker и Docker Compose.
2. Скопируйте `.env.example` в `.env` и заполните переменные.
3. Запустите окружение:
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

### 💻 Локальный запуск (Local)
1. Установите зависимости:
   ```bash
   npm install
   ```
2. Сгенерируйте Prisma Client:
   ```bash
   npx prisma generate
   ```
3. Запустите в режиме разработки:
   ```bash
   npm run start:dev
   ```

---

## 📖 Документация (API Docs)

После запуска API, документация Swagger доступна по адресу:
- **Local:** `http://localhost:4000/docs`
- **Docker:** `http://localhost:4000/docs`

---

## 🛠 Полезные команды (Useful Commands)

- `docker-compose -f docker-compose.dev.yml logs -f api` — Просмотр логов API.
- `docker exec -it moldmasters-api-dev npm run seed` — Запуск сидирования базы данных.
- `docker exec -it moldmasters-api-dev npx prisma studio` — Визуальный интерфейс БД (доступен на порту 5555).
- `npm run lint` — Проверка кода линтером.

---

## 🏗 Структура модулей (Module Structure)

| Модуль | Описание |
| :--- | :--- |
| `Users` | Управление пользователями, профилями и верификацией. |
| `Masters` | Каталог мастеров, поиск, фильтрация и портфолио. |
| `Leads` | Система управления заявками между клиентом и мастером. |
| `Notifications` | Отправка уведомлений (SMS, Telegram, Email, WS). |
| `Websocket` | Real-time коммуникации и уведомления. |
| `Analytics` | Сбор и отображение статистики производительности. |
| `Recommendations` | AI-based система рекомендаций для пользователей. |

---

## 📜 Лицензия
Private / MoldMasters Team.

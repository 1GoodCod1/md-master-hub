# MoldMasters Project ⚒️🇲🇩

Комплексная платформа для поиска и управления услугами мастеров в Молдове.
Platformă complexă pentru căutarea și gestionarea serviciilor oferite de meșteri în Moldova.

---

## 🏗 Структура проекта (Project Structure)

*   **[`/backend`](./backend)** — NestJS API, PostgreSQL, Prisma, Redis, Bull, Websockets.
*   **[`/frontend`](./frontend)** — React приложение на Vite.

---

## 🇷🇺 Быстрый старт (RU)

### 1. Настройка окружения (.env)
Скопируйте пример конфига в папке `backend` и заполните ключевые переменные:
```bash
cd backend
cp .env.example .env # Если файла нет, создайте его на основе .env
```
**Минимальные настройки для запуска:**
- `DATABASE_URL`: URL базы данных (в Docker: `postgresql://{your_username_postgres}:{your_password}@postgres:5432/project3`).
- `JWT_ACCESS_SECRET`: Любая длинная строка.
- `ID_ENCRYPTION_SECRET`: Секрет для маскировки ID (32 символа).

### 2. Запуск через Docker (Рекомендуется) 🐳
```bash
docker-compose -f docker-compose.dev.yml up -d
```

### 3. Работа с базой данных (Миграции и Seed)
**Через Docker:**
```bash
# Применить миграции
docker exec -it moldmasters-api-dev npx prisma migrate dev
# Заполнить базу тестовыми данными
docker exec -it moldmasters-api-dev npm run seed
```

**Локально (без Docker):**
```bash
cd backend
npm run prisma:migrate
npm run seed
```

---

## 🇷🇴 Start Rapid (RO)

### 1. Configurarea mediului (.env)
Copiați exemplul de configurare în folderul `backend` și completați variabilele cheie:
```bash
cd backend
# Creați fișierul .env conform necesităților
```
**Setări minime pentru pornire:**
- `DATABASE_URL`: URL-ul bazei de date (în Docker: `postgresql://postgres:bacardi@postgres:5432/project3`).
- `JWT_ACCESS_SECRET`: Orice șir de caractere lung.
- `ID_ENCRYPTION_SECRET`: Secret pentru mascare ID (32 caractere).

### 2. Pornire via Docker (Recomandat) 🐳
```bash
docker-compose -f docker-compose.dev.yml up -d
```

### 3. Operațiuni cu Baza de Date (Migrări și Seed)
**Prin Docker:**
```bash
# Aplicare migrări
docker exec -it moldmasters-api-dev npx prisma migrate dev
# Completare cu date de test
docker exec -it moldmasters-api-dev npm run seed
```

**Local (fără Docker):**
```bash
cd backend
npm run prisma:migrate
npm run seed
```

---

## 🛠 Компоненты / Componente
- **API Doc:** `http://localhost:4000/docs`
- **Frontend:** `http://localhost:3000`
- **Prisma Studio:** `npx prisma studio` (локально) или контейнер на порту `5555`.

---

## 📜 Контакты и Лицензия
**MoldMasters Team** | All rights reserved © 2024

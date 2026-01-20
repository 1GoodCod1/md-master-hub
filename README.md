# MoldMasters Project ⚒️🇲🇩

Комплексная платформа для поиска и управления услугами мастеров в Молдове.
Platformă complexă pentru căutarea și gestionarea serviciilor oferite de meșteri în Moldova.

---

## 🏗 Структура проекта (Project Structure)

Проект организован как монорепозиторий (Monorepo) с разделением на Frontend и Backend части для удобства масштабирования и деплоя.

*   **[`/backend`](./backend)** — NestJS API, база данных Prisma, Redis, очереди Bull и Websockets.
*   **[`/frontend`](./frontend)** — React приложение на Vite с использованием RTK Query и TailwindCSS.

---

## 🇷🇺 Быстрый старт (RU)

### 🐳 С использованием Docker (Рекомендуется)
Самый простой способ запустить весь проект (API, Frontend, DB, Redis) одной командой:

1. Склонируйте репозиторий.
2. Перейдите в папку `backend` и настройте файл `.env`.
3. Запустите Docker Compose из папки `backend`:
   ```bash
   cd backend
   docker-compose -f docker-compose.dev.yml up -d
   ```
4. **API:** `http://localhost:4000`
5. **Frontend:** `http://localhost:3000`
6. **Документация:** `http://localhost:4000/docs`

---

## 🇷🇴 Start Rapid (RO)

### 🐳 Utilizând Docker (Recomandat)
Cea mai simplă metodă de a porni întregul proiect (API, Frontend, DB, Redis) cu o singură comandă:

1. Clonați depozitul.
2. Accesați folderul `backend` și configurați fișierul `.env`.
3. Porniți Docker Compose din folderul `backend`:
   ```bash
   cd backend
   docker-compose -f docker-compose.dev.yml up -d
   ```
4. **API:** `http://localhost:4000`
5. **Frontend:** `http://localhost:3000`
6. **Documentație:** `http://localhost:4000/docs`

---

## 🛠 Основные компоненты системы

- **Authentication**: Система JWT с Access и Refresh токенами.
- **Leads System**: Управление заявками и уведомления мастеров в реальном времени.
- **Notifications**: Многоканальные уведомления (Telegram, SMS, Email, In-App).
- **Analytics**: Система сбора статистики посещений и конверсий.

---

## 📜 Контакты и Лицензия
**MoldMasters Team**
All rights reserved © 2024

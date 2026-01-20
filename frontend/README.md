# MoldMasters Frontend 🎨🇲🇩

Клиентская часть платформы MoldMasters, построенная на современном стеке React.
Partea de client a platformei MoldMasters, construită pe un stack modern React.

---

## 🇷🇺 Описание (RU)

Этот проект представляет собой SPA (Single Page Application), оптимизированное для работы с мастерами и клиентами. Интерфейс разработан с акцентом на скорость работы и удобство пользователя (UX).

### 🚀 Технологический стек
- **Framework:** React 18
- **Build Tool:** Vite
- **State Management:** Redux Toolkit + RTK Query (для работы с API)
- **Styling:** CSS Modules / Styled Components
- **Icons:** Lucide React / React Icons
- **Forms:** React Hook Form + Zod
- **Networking:** Axios / RTK Query

### 🛠 Особенности реализации
- **Автогенерация API**: Хуки данных синхронизированы с Backend Swagger.
- **Ролевая модель**: Динамическое меню и маршруты для Клиентов, Мастеров и Админов.
- **Real-time**: Интеграция с Socket.io для получения мгновенных уведомлений.

---

## 🇷🇴 Descrierea (RO)

Acest proiect este o aplicație de tip SPA (Single Page Application), optimizată pentru interacțiunea dintre meșteri și clienți. Interfața este dezvoltată cu accent pe viteză și experiența utilizatorului (UX).

### 🚀 Stack Tehnologic
- **Framework:** React 18
- **Build Tool:** Vite
- **State Management:** Redux Toolkit + RTK Query
- **Styling:** CSS Modules / Styled Components
- **Networking:** Axios / RTK Query

---

## 🏗 Запуск (Setup)

### 🐳 Docker
Если запущен общий `docker-compose` в корне проекта, фронтенд доступен по адресу:
- `http://localhost:3000`

### 💻 Локально (Local)
1. Установите зависимости:
   ```bash
   npm install
   ```
2. Настройте `.env`:
   ```bash
   VITE_API_URL=http://localhost:4000
   VITE_WS_URL=ws://localhost:4000
   ```
3. Запустите в режиме разработки:
   ```bash
   npm run dev
   ```

---

## 📂 Структура маршрутов (Routes)

| Путь | Доступ | Описание |
| :--- | :--- | :--- |
| `/` | Публичный | Главная страница и поиск. |
| `/masters/:id` | Публичный | Профиль конкретного мастера. |
| `/login` / `/register` | Публичный | Авторизация. |
| `/dashboard/*` | Мастер | Кабинет мастера (статистика, профиль). |
| `/admin/*` | Админ | Панель управления системой. |

---

## 📜 Лицензия
Private / MoldMasters Team.

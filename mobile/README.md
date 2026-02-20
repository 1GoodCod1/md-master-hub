# MoldMasters Mobile (React Native / Expo)

Мобильное приложение iOS и Android на Expo. Использует тот же backend API, что и веб-приложение.

## Запуск

Проект использует **Expo SDK 54** (совместим с текущей версией Expo Go в App Store / Play Store).

```bash
cd mobile
npm install --legacy-peer-deps
npm run prepare-assets   # создаёт icon.png, splash-icon.png, adaptive-icon.png (если ещё нет)
npx expo start
```

При ошибках разрешения зависимостей используйте `npm install --legacy-peer-deps`.

## Как смотреть результат (preview)

### 1. **Expo Go (рекомендуется для быстрого просмотра)**

- Установите приложение **Expo Go** на телефон ([iOS](https://apps.apple.com/app/expo-go/id982107779), [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)).
- В терминале после `npx expo start` появится **QR-код**.
- **Android**: откройте Expo Go и отсканируйте QR-код.
- **iOS**: откройте камеру, отсканируйте QR-код и перейдите по ссылке в Expo Go.

Изменения в коде подхватываются автоматически (fast refresh).

### 2. **Эмулятор / симулятор**

- **iOS** (только на Mac): в терминале Expo нажмите `i` или выполните `npx expo run:ios`.
- **Android**: запустите Android Emulator, затем в терминале Expo нажмите `a` или выполните `npx expo run:android`.

### 3. **Расширения в Cursor / VS Code для удобства**

- **Expo** — запуск и отладка Expo-проектов, просмотр логов.
- **React Native Tools** — отладка, запуск на устройстве/эмуляторе.

Установка: панель Extensions (Ctrl+Shift+X) → поиск «Expo» и «React Native Tools».

**Важно:** встроенного «preview в редакторе» как у веба у React Native нет — приложение всегда запускается в **Expo Go**, **симуляторе** или на **реальном устройстве**.

### Расширения для Cursor / VS Code

| Расширение | Зачем |
|------------|--------|
| **Expo** | Запуск проекта, логи, тунель, совместимость с SDK |
| **React Native Tools** | Отладка, запуск на устройстве/эмуляторе, breakpoints |

Установка: `Ctrl+Shift+X` → поиск «Expo» и «React Native Tools» → Install.

## Переменные окружения

Скопируйте `.env.example` в `.env` и при необходимости измените:

- На **реальном телефоне** укажите IP вашего компьютера в сети, например: `EXPO_PUBLIC_API_URL=http://192.168.1.10:4000`.
- **Android-эмулятор**: `EXPO_PUBLIC_API_URL=http://10.0.2.2:4000`.
- **iOS-симулятор**: можно оставить `http://localhost:4000`.

## Структура

- `app/` — экраны и маршруты (Expo Router).
- `src/api/` — запросы к backend (auth, masters).
- `src/store/` — Redux (auth).
- `src/hooks/` — хуки (восстановление сессии).
- `src/types/` — типы.
- `src/env.ts` — конфиг API/WS.

Функциональность постепенно переносится с веб-приложения; backend общий.

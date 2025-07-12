# Telegram MiniApp Marketplace (MVP)

This project is a minimal viable product of a Telegram Mini App marketplace built with Node/Express (backend) and React (frontend).

## Prerequisites

- Node.js >= 18

## Getting Started

### 1. Install dependencies

```bash
# From repository root
cd server && npm install
cd ../client && npm install
```

### 2. Run development servers (two terminals)

```bash
# Terminal 1: backend
cd server
npm run dev

# Terminal 2: frontend
cd ../client
npm start
```

- Backend runs on `http://localhost:4000`
- Frontend runs on `http://localhost:3000` and proxies API requests to backend.

### 3. Add the Web App to Telegram

Set your bot’s Web App URL (e.g., `https://<ngrok-id>.ngrok.io`) in `BotFather` > `Edit Menu > Edit Web App`.

For local development, expose ports via tools like `ngrok`.

## Deployment

You can deploy backend and frontend separately (e.g., Render + Netlify) or as a single container. Make sure to set correct CORS and `TELEGRAM_BOT_TOKEN` in production and implement proper initData hash verification (left out for MVP).

## Telegram Bot / Android Photo Workaround

Android в веб-вью Telegram Mini App не отдаёт файловую систему, поэтому фото загружаются через самого бота.

### Шаги настройки

1. Создать бота у BotFather и получить `BOT_TOKEN`.
2. На локальной машине:
   1. Перейти в каталог `server`.
   2. Создать `.env` (или скопировать из `.env.example`) и указать токен:
      ```env
      BOT_TOKEN=123456:ABCDEF...
      ```
   3. Запустить backend:
      ```bash
      cd server
      npm install
      npm run dev
      ```
3. В production (Fly.io): установить секрет и задать webhook.
   ```bash
   fly secrets set BOT_TOKEN=123456:ABCDEF...
   # если уже деплойнут контейнер
   fly deploy
   ```
4. Установить webhook, чтобы Telegram слал обновления вашему серверу:
   ```bash
   curl "https://api.telegram.org/bot<YOUR_TOKEN>/setWebhook?url=https://<YOUR_APP>.fly.dev/api/bot/webhook"
   ```
5. Проверьте логи Fly (`fly logs`) – вы должны увидеть строки `Received message from Telegram:` при отправке фото боту.
6. В самом MiniApp (Android) нажмите «Добавить фото» → бот откроется → отправьте фото → вернитесь и нажмите «🔄 Обновить фотографии».

## Notes

- Data is stored in memory; restart wipes data. Replace with a real DB for production.
- Security checks (initData validation) are minimal.

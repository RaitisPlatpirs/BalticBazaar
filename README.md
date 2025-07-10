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

## Notes

- Data is stored in memory; restart wipes data. Replace with a real DB for production.
- Security checks (initData validation) are minimal.

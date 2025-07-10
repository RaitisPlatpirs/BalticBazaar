# 🚀 Руководство по деплою в продакшене

## Предварительные требования

### 1. Установка инструментов

**Fly.io CLI:**
```bash
# macOS
brew install flyctl

# Windows
powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"

# Linux
curl -L https://fly.io/install.sh | sh
```

**Netlify CLI:**
```bash
npm install -g netlify-cli
```

### 2. Аутентификация

**Fly.io:**
```bash
fly auth login
```

**Netlify:**
```bash
netlify login
```

## 🎯 Быстрый деплой

### Автоматический деплой (рекомендуется)

```bash
# Сделать скрипт исполняемым
chmod +x deploy.sh

# Запустить деплой
./deploy.sh
```

### Ручной деплой

#### 1. Деплой бэкэнда на Fly.io

```bash
# Из корня проекта
fly deploy --remote-only
```

#### 2. Деплой фронта на Netlify

```bash
# Перейти в папку клиента
cd client

# Собрать проект
npm run build

# Деплой через CLI
netlify deploy --prod --dir=dist

# Или через веб-интерфейс:
# 1. Перейти на https://app.netlify.com
# 2. Перетащить папку client/dist
```

## 🔧 Конфигурация

### Переменные окружения

**Fly.io (бэкэнд):**
```bash
fly secrets set NODE_ENV=production
fly secrets set DB_PATH=/data/market.db
fly secrets set UPLOAD_DIR=/data
```

**Netlify (фронт):**
- `REACT_APP_API=https://market-backend.fly.dev`

### Настройка Telegram Bot

1. Откройте [@BotFather](https://t.me/botfather) в Telegram
2. Выберите вашего бота
3. `/setmenubutton` или `/setcommands`
4. Установите Web App URL: `https://your-netlify-app.netlify.app`

## 📊 Мониторинг

### Логи Fly.io

```bash
# Просмотр логов в реальном времени
fly logs

# Просмотр логов конкретного приложения
fly logs -a market-backend

# Просмотр логов с фильтрацией
fly logs | grep "upload"
```

### Статус приложения

```bash
# Проверка статуса
fly status

# Информация о приложении
fly info
```

### Netlify Analytics

- Перейдите в [Netlify Dashboard](https://app.netlify.com)
- Выберите ваш сайт
- Вкладка "Analytics" для статистики

## 🧪 Тестирование

### Тест бэкэнда

```bash
# Проверка здоровья приложения
curl https://market-backend.fly.dev/

# Тест загрузки файла
curl -X POST -F "file=@test-image.jpg" https://market-backend.fly.dev/api/upload
```

### Тест фронта

1. Откройте ваш Netlify URL
2. Проверьте загрузку фотографий
3. Убедитесь, что API запросы работают

### Тест в Telegram

1. Откройте вашего бота в Telegram
2. Запустите Web App
3. Попробуйте загрузить фотографии
4. Проверьте создание объявлений

## 🔄 Обновления

### Обновление бэкэнда

```bash
# Деплой новой версии
fly deploy --remote-only

# Откат к предыдущей версии
fly releases
fly rollback vX
```

### Обновление фронта

```bash
cd client
npm run build
netlify deploy --prod --dir=dist
```

## 🚨 Устранение неполадок

### Проблемы с Fly.io

```bash
# Проверка статуса
fly status

# Перезапуск приложения
fly apps restart market-backend

# Просмотр логов ошибок
fly logs | grep -i error
```

### Проблемы с Netlify

```bash
# Проверка сборки
cd client
npm run build

# Локальный тест
npx serve dist
```

### Проблемы с загрузкой фотографий

1. Проверьте CORS настройки
2. Убедитесь, что папка uploads существует
3. Проверьте права доступа к файлам
4. Посмотрите логи сервера

## 📈 Масштабирование

### Fly.io

```bash
# Увеличение количества машин
fly scale count 2

# Увеличение ресурсов
fly scale memory 2048
fly scale cpu 2
```

### Netlify

- Автоматическое масштабирование
- CDN глобально доступен
- Ограничения: 100GB трафика/месяц на бесплатном плане

## 🔒 Безопасность

### Рекомендации

1. **HTTPS**: Автоматически включен на Fly.io и Netlify
2. **CORS**: Настроен для ваших доменов
3. **Валидация файлов**: Проверка типов и размеров
4. **Логирование**: Мониторинг подозрительной активности

### Мониторинг безопасности

```bash
# Просмотр логов доступа
fly logs | grep "POST /api/upload"

# Проверка подозрительной активности
fly logs | grep -i "error\|failed\|unauthorized"
```

## 💰 Стоимость

### Fly.io
- **Бесплатно**: 3 shared-cpu-1x 256mb VMs
- **Платно**: $1.94/месяц за 1GB RAM

### Netlify
- **Бесплатно**: 100GB трафика/месяц
- **Платно**: $19/месяц за Pro план

## 📞 Поддержка

### Полезные ссылки

- [Fly.io Documentation](https://fly.io/docs/)
- [Netlify Documentation](https://docs.netlify.com/)
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [Telegram Web App](https://core.telegram.org/bots/webapps)

### Логи и отладка

```bash
# Полная диагностика
fly doctor

# Проверка конфигурации
fly config show

# Тест подключения
fly ping
``` 
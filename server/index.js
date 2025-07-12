// Load env vars from .env (only in development/local)
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const bodyParser = require('body-parser');
const fetch = require('node-fetch');


const { initDb, models, sequelize } = require('./models');

const app = express();
// CORS for dev / ngrok / Telegram MiniApps
app.use((req,res,next)=>{
  res.set('Access-Control-Allow-Origin','*');
  res.set('Access-Control-Allow-Methods','GET,POST,PUT,DELETE,OPTIONS');
  res.set('Access-Control-Allow-Headers','Content-Type,Authorization,X-Telegram-Init-Data');
  if(req.method==='OPTIONS') return res.sendStatus(204);
  next();
});
const PORT = process.env.PORT || 4001;

app.use(cors());
// directory where uploaded images are stored (defaults to server/uploads or a custom volume path)
const UPLOADS_ROOT = path.join(process.env.UPLOAD_DIR || __dirname, 'uploads');

// serve client assets (placeholder image)
app.use('/assets', express.static(path.join(__dirname, 'assets')));
// serve uploaded images
app.use('/uploads', express.static(UPLOADS_ROOT));

app.use(bodyParser.json());

// Endpoint to receive client logs
app.post('/api/client-log', (req, res) => {
  try {
    const fs = require('fs');
    const logDir = path.join(__dirname, 'client-logs');
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    const logFile = path.join(logDir, new Date().toISOString().slice(0, 10) + '.log');
    const entry = `[${new Date().toISOString()}] [${req.body.level}] ${req.body.ua} -> ${req.body.msg}\n`;
    fs.appendFileSync(logFile, entry);
  } catch (e) {
    console.error('Failed to write client-log', e);
  }
  res.json({ status: 'ok' });
});

// Init DB
initDb().then(() => console.log('DB synced'));
  
    
  
  
  

// File upload (max 20MB per image)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = UPLOADS_ROOT;
    const fs = require('fs');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, unique);
  }
});
const upload = multer({ 
  storage, 
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    // Log file info for debugging
    console.log('Multer processing file:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size
    });
    
    // Check if file is an image
    if (!file.mimetype.startsWith('image/')) {
      console.error('Invalid file type:', file.mimetype);
      return cb(new Error('Only image files are allowed'), false);
    }
    
    cb(null, true);
  }
});

app.post('/api/upload', upload.single('file'), (req, res, next) => {
  console.log('Upload request received:', {
    hasFile: !!req.file,
    fileSize: req.file?.size,
    fileName: req.file?.originalname,
    fileType: req.file?.mimetype,
    headers: req.headers
  });
  
  if (!req.file) {
    console.error('No file in upload request');
    return res.status(400).json({ error: 'file required' });
  }
  
  try {
    const proto = req.headers['x-forwarded-proto'] || req.protocol;
    const host = req.headers['x-forwarded-host'] || req.get('host');
    const url = `${proto}://${host}/uploads/${req.file.filename}`;
    
    console.log('File uploaded successfully:', {
      filename: req.file.filename,
      size: req.file.size,
      url: url
    });
    
    res.json({ url });
  } catch (error) {
    console.error('Error processing upload:', error);
    res.status(500).json({ error: 'upload processing failed' });
  }
}, (error, req, res, next) => {
  // Handle multer errors
  console.error('Multer error:', error);
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File too large. Maximum size is 20MB.' });
  }
  if (error.message === 'Only image files are allowed') {
    return res.status(400).json({ error: 'Only image files are allowed' });
  }
  res.status(500).json({ error: 'File upload failed' });
});

// Routes
app.get('/api/banners', async (req, res) => {
  const banners = await models.Banner.findAll({ order: [['order_index', 'ASC']] });
  res.json(banners);
});

//app.get('/api/categories', async (req, res) => {
//  const cats = await models.Category.findAll();
//  res.json(cats);
//});

app.get('/api/products', async (req, res) => {
  console.log('Get products query', req.query);
  const { sort = 'createdAt', limit = 20, offset = 0, category, query, country } = req.query;
  const where = {};
  if (category) where.category = category;
  if (country && country !== 'baltic') {
    const { Op } = require('sequelize');
    where.country = country.toUpperCase();
  }
  if (query) where.title = { [require('sequelize').Op.like]: `%${query}%` };
  const products = await models.Product.findAll({ where, limit: +limit, offset: +offset, order: [[sort, 'DESC']], include: models.Image });
  res.json(products);
});



// Create product
app.post('/api/products', async (req, res) => {
  const { title, description, price, category, country, city, images = [] } = req.body;
  const allowedCountries = ['LV','LT','EE'];
  if (!country || !allowedCountries.includes(country)) {
    return res.status(400).json({ error: 'country required (LV|LT|EE)' });
  }
  if (!title || !price) return res.status(400).json({ error: 'title & price required' });
  const product = await models.Product.create({ title, description, price, category, country, city, seller_id: null }); // TODO auth user
  if (images.length) {
    await models.Image.bulkCreate(images.map((url, i) => ({ url, order_index: i, product_id: product.id })));
  } else {
    // add default placeholder image
    const proto = req.headers['x-forwarded-proto'] || req.protocol;
    const host = req.headers['x-forwarded-host'] || req.get('host');
    const url = `${proto}://${host}/assets/no_photo/no_photo.jpg`;
    await models.Image.create({ url, order_index: 0, product_id: product.id });
  }
  const full = await models.Product.findByPk(product.id, { include: models.Image });
  res.status(201).json(full);
});

// Get single product
app.get('/api/products/:id', async (req, res) => {
  const product = await models.Product.findByPk(req.params.id, { include: models.Image });
  if (!product) return res.status(404).json({ error: 'not found' });
  res.json(product);
});

// Unique view counter
app.post('/api/products/:id/view', async (req, res) => {
  const id = parseInt(req.params.id,10);
  if (Number.isNaN(id)) return res.status(400).json({ error: 'invalid id' });
  const existing = await models.Product.findByPk(id);
  if (!existing) return res.status(404).json({ error: 'product not found' });
  const { userId } = req.body || {};
  if (!userId) return res.status(400).json({ error: 'userId required' });
  let created = false;
  try {
    const [uvRow, wasCreated] = await models.UniqueView.findOrCreate({ where: { product_id: id, user_id: userId } });
    created = wasCreated;
  } catch (err) {
    if (err.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({ error: 'product not found for view' });
    }
    if (err.name !== 'SequelizeTimeoutError') throw err;
  }
  if (created) {
    try {
      // ensure NULL treated as 0
await sequelize.query('UPDATE Products SET views = COALESCE(views,0)+1 WHERE id = :id', { replacements: { id } });
    } catch (err) {
      if (err.name !== 'SequelizeTimeoutError') throw err;
    }
  }
  const product = await models.Product.findByPk(id);
  res.json({ views: product ? product.views : 0 });
});

// Send message to user via Telegram bot
app.post('/api/bot/send-message', async (req, res) => {
  const { userId, message } = req.body;
  
  if (!userId || !message) {
    return res.status(400).json({ error: 'userId and message required' });
  }
  
  const BOT_TOKEN = process.env.BOT_TOKEN;
  if (!BOT_TOKEN) {
    return res.status(500).json({ error: 'BOT_TOKEN not configured' });
  }
  
  try {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: userId,
        text: message,
        parse_mode: 'HTML'
      })
    });
    
    const result = await response.json();
    
    if (!result.ok) {
      console.error('Telegram API error:', result);
      return res.status(500).json({ error: 'Failed to send message via Telegram' });
    }
    
    res.json({ success: true, messageId: result.result.message_id });
  } catch (error) {
    console.error('Error sending Telegram message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Webhook endpoint for receiving messages from Telegram bot
app.post('/api/bot/webhook', async (req, res) => {
  const { message } = req.body;
  
  if (!message) {
    return res.sendStatus(200); // Always respond with 200 to Telegram
  }
  
  console.log('Received message from Telegram:', {
    userId: message.from?.id,
    username: message.from?.username,
    hasPhoto: !!message.photo,
    hasDocument: !!message.document,
    text: message.text
  });
  
  const userId = message.from?.id;
  if (!userId) {
    return res.sendStatus(200);
  }
  
  try {
    // Handle photo messages
    if (message.photo && message.photo.length > 0) {
      const photo = message.photo[message.photo.length - 1]; // Get the largest photo
      await handlePhotoFromBot(userId, photo);
    }
    
    // Handle document messages (files)
    if (message.document && message.document.mime_type?.startsWith('image/')) {
      await handleDocumentFromBot(userId, message.document);
    }
    
    // Handle text messages
    if (message.text) {
      await handleTextFromBot(userId, message.text);
    }
    
  } catch (error) {
    console.error('Error processing webhook message:', error);
  }
  
  res.sendStatus(200);
});

// Get user's photos from bot
app.get('/api/bot/user-photos/:userId', async (req, res) => {
  const { userId } = req.params;
  
  try {
    const photos = await getUserPhotosFromBot(userId);
    res.json({ photos });
  } catch (error) {
    console.error('Error getting user photos:', error);
    res.status(500).json({ error: 'Failed to get user photos' });
  }
});

// Helper function to handle photos from bot
async function handlePhotoFromBot(userId, photo) {
  const BOT_TOKEN = process.env.BOT_TOKEN;
  if (!BOT_TOKEN) return;
  
  try {
    // Get file info
    const fileResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getFile?file_id=${photo.file_id}`);
    const fileData = await fileResponse.json();
    
    if (!fileData.ok) {
      console.error('Failed to get file info:', fileData);
      return;
    }
    
    const filePath = fileData.result.file_path;
    const fileUrl = `https://api.telegram.org/file/bot${BOT_TOKEN}/${filePath}`;
    
    // Download the file
    const imageResponse = await fetch(fileUrl);
    const imageBuffer = await imageResponse.buffer();
    
    // Save to uploads directory
    const fs = require('fs');
    const ext = path.extname(filePath) || '.jpg';
    const filename = `bot_${userId}_${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`;
    const filePathLocal = path.join(UPLOADS_ROOT, filename);
    
    fs.writeFileSync(filePathLocal, imageBuffer);
    
    // Create URL
    const proto = 'https'; // Assuming HTTPS in production
    const host = process.env.FLY_APP_NAME ? `${process.env.FLY_APP_NAME}.fly.dev` : 'localhost:4001';
    const url = `${proto}://${host}/uploads/${filename}`;
    
    // Store in database or temporary storage
    await storeUserPhoto(userId, url, filename);
    
    console.log('Photo saved from bot:', { userId, filename, url });
    
    // Send confirmation to user
    await sendBotMessage(userId, '✅ Фотография успешно получена! Вы можете вернуться в приложение и нажать "Обновить фотографии".');
    
  } catch (error) {
    console.error('Error handling photo from bot:', error);
    await sendBotMessage(userId, '❌ Ошибка при обработке фотографии. Попробуйте еще раз.');
  }
}

// Helper function to handle documents from bot
async function handleDocumentFromBot(userId, document) {
  const BOT_TOKEN = process.env.BOT_TOKEN;
  if (!BOT_TOKEN) return;
  
  try {
    // Get file info
    const fileResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getFile?file_id=${document.file_id}`);
    const fileData = await fileResponse.json();
    
    if (!fileData.ok) {
      console.error('Failed to get file info:', fileData);
      return;
    }
    
    const filePath = fileData.result.file_path;
    const fileUrl = `https://api.telegram.org/file/bot${BOT_TOKEN}/${filePath}`;
    
    // Download the file
    const imageResponse = await fetch(fileUrl);
    const imageBuffer = await imageResponse.buffer();
    
    // Save to uploads directory
    const fs = require('fs');
    const ext = path.extname(document.file_name) || '.jpg';
    const filename = `bot_${userId}_${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`;
    const filePathLocal = path.join(UPLOADS_ROOT, filename);
    
    fs.writeFileSync(filePathLocal, imageBuffer);
    
    // Create URL
    const proto = 'https'; // Assuming HTTPS in production
    const host = process.env.FLY_APP_NAME ? `${process.env.FLY_APP_NAME}.fly.dev` : 'localhost:4001';
    const url = `${proto}://${host}/uploads/${filename}`;
    
    // Store in database or temporary storage
    await storeUserPhoto(userId, url, filename);
    
    console.log('Document saved from bot:', { userId, filename, url });
    
    // Send confirmation to user
    await sendBotMessage(userId, '✅ Файл успешно получен! Вы можете вернуться в приложение и нажать "Обновить фотографии".');
    
  } catch (error) {
    console.error('Error handling document from bot:', error);
    await sendBotMessage(userId, '❌ Ошибка при обработке файла. Попробуйте еще раз.');
  }
}

// Helper function to handle text messages from bot
async function handleTextFromBot(userId, text) {
  if (text.toLowerCase().includes('помощь') || text.toLowerCase().includes('help')) {
    await sendBotMessage(userId, `📸 <b>Инструкция по загрузке фотографий</b>

Отправьте мне фотографии для вашего объявления. Я их сохраню и вы сможете использовать их в приложении.

<b>Поддерживаемые форматы:</b>
• JPG, PNG, GIF
• Максимальный размер: 20 МБ

<b>Как использовать:</b>
1. Отправьте фотографии в этот чат
2. Вернитесь в приложение
3. Нажмите "Обновить фотографии"

<b>Команды:</b>
/help - показать эту справку
/clear - очистить все фотографии`);
  } else if (text.toLowerCase().includes('/clear')) {
    await clearUserPhotos(userId);
    await sendBotMessage(userId, '🗑 Все ваши фотографии очищены.');
  } else {
    await sendBotMessage(userId, 'Отправьте фотографии для вашего объявления. Для справки напишите "помощь".');
  }
}

// Helper function to send message via bot
async function sendBotMessage(userId, message) {
  const BOT_TOKEN = process.env.BOT_TOKEN;
  if (!BOT_TOKEN) return;
  
  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: userId,
        text: message,
        parse_mode: 'HTML'
      })
    });
  } catch (error) {
    console.error('Error sending bot message:', error);
  }
}

// Helper function to store user photo
async function storeUserPhoto(userId, url, filename) {
  const { BotPhoto } = models;
  try {
    await BotPhoto.create({ user_id: userId, url, filename });
  } catch (err) {
    console.error('DB error storing bot photo:', err);
  }
}

// Helper function to get user photos
async function getUserPhotosFromBot(userId) {
  const { BotPhoto } = models;
  try {
    const rows = await BotPhoto.findAll({ where: { user_id: userId }, order: [['createdAt', 'DESC']] });
    return rows.map(r => ({ url: r.url, filename: r.filename, timestamp: r.createdAt }));
  } catch (err) {
    console.error('DB error reading bot photos:', err);
    return [];
  }
}

// Helper function to clear user photos
async function clearUserPhotos(userId) {
  const { BotPhoto } = models;
  try {
    await BotPhoto.destroy({ where: { user_id: userId } });
  } catch (err) {
    console.error('DB error clearing bot photos:', err);
  }
}

// Health check
app.get('/', (req, res) => {
  res.send('Telegram MiniApp Marketplace backend is running');
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

const crypto = require('crypto');

// Simple middleware to verify Telegram initData HMAC (optional: can be disabled in dev)
module.exports = function initDataMiddleware(req, res, next) {
  const initData = req.headers['x-init-data'];
  if (!initData) return next(); // skip for dev

  const BOT_TOKEN = process.env.BOT_TOKEN;
  if (!BOT_TOKEN) return res.status(500).json({ error: 'BOT_TOKEN not set' });

  const [hashPart, dataPart] = initData.split('hash=');
  if (!hashPart || !dataPart) return res.status(400).json({ error: 'Bad init data' });

  const secret = crypto.createHash('sha256').update(BOT_TOKEN).digest();
  const hmac = crypto.createHmac('sha256', secret).update(hashPart).digest('hex');

  if (hmac !== dataPart) return res.status(403).json({ error: 'Invalid init data' });
  next();
};

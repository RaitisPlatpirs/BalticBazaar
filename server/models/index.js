const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_PATH || path.join(__dirname, '..', 'market.db'),
  logging: false,
});

// User (telegram)
const User = sequelize.define('User', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
  },
  first_name: DataTypes.STRING,
  last_name: DataTypes.STRING,
  username: DataTypes.STRING,
  photo_url: DataTypes.STRING,
});

// Category
const Category = sequelize.define('Category', {
  name: DataTypes.STRING,
});

// Product
const Product = sequelize.define('Product', {
  title: { type: DataTypes.STRING, allowNull: false },
  description: DataTypes.TEXT,
  price: { type: DataTypes.FLOAT, allowNull: false },
  category: DataTypes.STRING,
  country: DataTypes.STRING,
  city: DataTypes.STRING,
  sales_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  views: { type: DataTypes.INTEGER, defaultValue: 0 },
});

// Image
const Image = sequelize.define('Image', {
  url: DataTypes.STRING,
  order_index: DataTypes.INTEGER,
});

// BotPhoto – images sent by users to the Telegram bot (used for Android upload workaround)
const BotPhoto = sequelize.define('BotPhoto', {
  user_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  url: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  filename: DataTypes.STRING,
});

// Banner
const Banner = sequelize.define('Banner', {
  image_url: DataTypes.STRING,
  link_url: DataTypes.STRING,
  order_index: DataTypes.INTEGER,
});

// Unique product view
const UniqueView = sequelize.define('UniqueView', {
  product_id: { type: DataTypes.INTEGER, primaryKey: true },
  user_id: { type: DataTypes.STRING, primaryKey: true },
}, { timestamps: false });
UniqueView.belongsTo(Product, { foreignKey: 'product_id' });
Product.hasMany(UniqueView, { foreignKey: 'product_id' });

// Order
const Order = sequelize.define('Order', {
  status: { type: DataTypes.STRING, defaultValue: 'created' },
});

// Associations
User.hasMany(Product, { foreignKey: 'seller_id' });
Product.belongsTo(User, { foreignKey: 'seller_id' });

Product.hasMany(Image, { foreignKey: 'product_id' });
Image.belongsTo(Product, { foreignKey: 'product_id' });

Product.hasMany(Order, { foreignKey: 'product_id' });
Order.belongsTo(Product, { foreignKey: 'product_id' });

User.hasMany(Order, { foreignKey: 'buyer_id' });
Order.belongsTo(User, { foreignKey: 'buyer_id' });

async function initDb() {
  // improve concurrency for SQLite
  await sequelize.query('PRAGMA journal_mode = WAL;');
  await sequelize.query('PRAGMA busy_timeout = 5000;');
  await sequelize.sync();

  // Seed categories if empty
  const catCount = await Category.count();
  if (!catCount) {
    const cats = [
      'Транспорт', 'Недвижимость', 'Электроника', 'Одежда', 'Детское',
      'Хобби', 'Спорт', 'Животные', 'Услуги', 'Работа', 'Другое',
    ];
    await Category.bulkCreate(cats.map(name => ({ name })));
  }

  // Seed banners
  const bannerCount = await Banner.count();
  if (!bannerCount) {
    await Banner.bulkCreate([
      { image_url: 'https://wibes-07.wbbasket.ru/016b4ecb-f9a7-4bd5-b011-c47d867f547a/98444-wbkids_articles_editor-preview.jpg', link_url: '#', order_index: 1 },
      { image_url: 'https://via.placeholder.com/320x120?text=Banner+2', link_url: '#', order_index: 2 },
      { image_url: 'https://via.placeholder.com/320x120?text=Banner+3', link_url: '#', order_index: 3 },
    ]);
  }
}

module.exports = {
  sequelize,
  initDb,
  models: { User, Category, Product, Image, Banner, Order, UniqueView, BotPhoto },
};

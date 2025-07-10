import React, { useState } from 'react';
import CategorySelector from '../components/CategorySelector';
import DropdownSelect from '../components/DropdownSelect';
import DynamicField from '../components/DynamicField';
import PhotoUploader from '../components/PhotoUploader';
import { useNavigate } from 'react-router-dom';
import { API } from '../api';
import './Create.css';

// Top-level categories
const categories = [
  'Электроника',
  'Мода и Стиль',
  'Для дома и сада',
  'Транспорт',
  'Хобби, Отдых и Спорт',
  'Детский мир',
  'Услуги',
  'Недвижимость',
  'Работа',
  'Прочее',
];

// 2-й уровень
const subcategories = {
  'Электроника': [
    'Мобильные телефоны и аксессуары',
    'Компьютеры и комплектующие',
    'Аудио и Видео',
    'Фото- и Видеотехника',
    'Бытовая техника',
    'Игровые приставки и игры',
    'Офисная техника',
    'Портативная электроника',
    'Инструменты и оборудование',
    'Другая электроника',
  ],
  'Мода и Стиль': [
    'Женская одежда',
    'Мужская одежда',
    'Обувь',
    'Аксессуары',
    'Часы',
    'Парфюмерия и Косметика',
  ],
  'Для дома и сада': [
    'Мебель',
    'Декор и Интерьер',
    'Посуда и кухонные принадлежности',
    'Текстиль',
    'Растения и товары для сада',
    'Строительство и ремонт',
    'Бытовая химия и хозтовары',
    'Сантехника',
    'Отопление и вентиляция',
    'Другое для дома и сада',
  ],
  'Транспорт': [
    'Легковые автомобили',
    'Мотоциклы и скутеры',
    'Грузовики и спецтехника',
    'Водный транспорт',
    'Велосипеды',
    'Запчасти и аксессуары',
    'Другой транспорт',
  ],
  'Хобби, Отдых и Спорт': [
    'Спорт',
    'Музыкальные инструменты',
    'Книги и журналы',
    'Коллекционирование',
    'Искусство',
    'Билеты',
    'Туризм и кемпинг',
    'Рыбалка и охота',
    'Настольные игры и головоломки',
    'Рукоделие и творчество',
    'Зоотовары',
    'Другое для хобби и отдыха',
  ],
  'Детский мир': [
    'Детская одежда и обувь',
    'Игрушки',
    'Коляски и автокресла',
    'Мебель для детской',
    'Товары для школы и творчества',
    'Товары для беременных и новорожденных',
    'Другое для детей',
  ],
  'Услуги': [
    'Ремонт и строительство',
    'Красота и здоровье',
    'Образование и курсы',
    'Транспортные услуги',
    'IT-услуги',
    'Фото и видеоуслуги',
    'Юридические услуги',
    'Бытовые услуги',
    'Финансовые услуги',
    'Другие услуги',
  ],
  'Недвижимость': [
    'Квартиры',
    'Дома',
    'Коммерческая недвижимость',
    'Земельные участки',
    'Гаражи и парковочные места',
    'Обмен',
  ],
  'Работа': [
    'Поиск сотрудников',
    'Поиск работы',
  ],
  Прочее: ['Другое'],
  // Электроника
  'Электроника-Смартфоны': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'memory', label: 'Память ГБ', type: 'select', options: ['32','64','128','256','512'] },
    { name: 'battery', label: 'Заряд %', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Как новый','Б/у','Не работает'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Электроника-Ноутбуки': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'ram', label: 'ОЗУ ГБ', type: 'number' },
    { name: 'ssd', label: 'SSD ГБ', type: 'number' },
    { name: 'size', label: 'Диагональ ″', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Одежда унисекс базовая
  'Одежда-Толстовки': [
    { name: 'title', label: 'Название', required: true },
    { name: 'size', label: 'Размер', type: 'select', options: ['XS','S','M','L','XL'] },
    { name: 'color', label: 'Цвет' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Велосипеды
  'Спорт-Велосипеды': [
    { name: 'title', label: 'Марка/модель', required: true },
    { name: 'type', label: 'Тип', type: 'select', options: ['Горный','Шоссе','Городской','BMX'] },
    { name: 'wheel', label: 'Колесо ″', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Услуги - ремонт
  'Ремонт и строительство-Электромонтаж': [
    { name: 'title', label: 'Название услуги', required: true },
    { name: 'experience', label: 'Опыт лет', type: 'number' },
    { name: 'warranty', label: 'Гарантия', type: 'select', options: ['Да','Нет'] },
    { name: 'price', label: 'Цена от (€)', type: 'number' },
  ],
};

// 3-й уровень (глубокий)
const subSubcategories = {
  'Мобильные телефоны и аксессуары': ['Смартфоны', 'Кнопочные телефоны', 'Аксессуары'],
  'Компьютеры и комплектующие': ['Ноутбуки', 'Настольные ПК', 'Мониторы', 'Аксессуары', 'Комплектующие'],
  'Аудио и Видео': ['Телевизоры', 'Домашние кинотеатры', 'Аудиосистемы', 'Наушники'],
  'Фото- и Видеотехника': ['Фотоаппараты', 'Видеокамеры', 'Аксессуары'],
  'Бытовая техника': ['Большая', 'Мелкая'],
  'Игровые приставки и игры': ['Приставки', 'Игры', 'Аксессуары'],
  'Офисная техника': ['Принтеры', 'Сканеры', 'Проекторы'],
  'Портативная электроника': ['Смарт-часы'],
  'Инструменты и оборудование': ['Электроинструменты', 'Измерительные приборы'],
  'Декор и Интерьер': ['Картины', 'Зеркала', 'Вазы', 'Светильники', 'Подушки', 'Пледы'],
  'Текстиль': ['Постельное белье', 'Полотенца', 'Шторы'],
  'Растения и товары для сада': ['Комнатные растения', 'Садовый инвентарь', 'Семена', 'Рассада'],
  'Строительство и ремонт': ['Материалы', 'Инструменты'],
  'Водный транспорт': ['Лодки', 'Яхты'],
  'Запчасти и аксессуары': ['Автомобильные', 'Мотоциклетные', 'Велосипедные'],
  'Спорт': ['Тренажеры', 'Спортивная одежда', 'Инвентарь для командных видов спорта', 'Инвентарь для зимних видов спорта', 'Инвентарь для водного спорта'],
  'Музыкальные инструменты': ['Гитары', 'Фортепиано', 'Барабаны', 'Духовые', 'Смычковые'],
  'Коллекционирование': ['Монеты', 'Марки', 'Значки', 'Антиквариат'],
  'Искусство': ['Картины', 'Скульптуры'],
  'Туризм и кемпинг': ['Палатки', 'Спальные мешки', 'Рюкзаки', 'Снаряжение для походов'],
  'Зоотовары': ['Корма', 'Аксессуары', 'Клетки', 'Аквариумы'],
  'Ремонт и строительство': ['Электромонтаж', 'Сантехника', 'Отделка', 'Ремонт бытовой техники', 'Мелкий бытовой ремонт', 'Строительные работы'],
  'Красота и здоровье': ['Парикмахерские услуги', 'Маникюр/Педикюр', 'Массаж', 'Косметология', 'Фитнес-тренировки'],
  'Образование и курсы': ['Репетиторство', 'Языковые курсы', 'IT-курсы', 'Музыкальные уроки', 'Спортивные секции'],
  'Транспортные услуги': ['Грузоперевозки', 'Пассажирские перевозки', 'Такси', 'Автосервис', 'Переезды'],
  'IT-услуги': ['Разработка сайтов', 'Дизайн', 'SMM/SEO'],
  'Фото и видеоуслуги': ['Фотосессии', 'Видеосъемка', 'Редактирование фото/видео'],
  'Квартиры': ['Продажа', 'Аренда'],
  'Дома': ['Продажа', 'Аренда'],
  'Коммерческая недвижимость': ['Продажа', 'Аренда'],
  'Поиск сотрудников': ['IT и Разработка', 'Продажи и Маркетинг', 'Производство и Строительство', 'Сфера услуг и HoReCa', 'Административный персонал', 'Финансы и Бухгалтерия', 'Медицина и Фармацевтика', 'Логистика и Склад', 'Образование и Наука', 'Без опыта и Студенты', 'Юриспруденция', 'Другие сферы'],
  'Поиск работы': ['IT и Разработка', 'Продажи и Маркетинг', 'Производство и Строительство', 'Сфера услуг и HoReCa', 'Административный персонал', 'Финансы и Бухгалтерия', 'Медицина и Фармацевтика', 'Логистика и Склад', 'Образование и Наука', 'Без опыта и Студенты', 'Юриспруденция', 'Другие сферы'],
  // Электроника
  'Электроника-Смартфоны': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'memory', label: 'Память ГБ', type: 'select', options: ['32','64','128','256','512'] },
    { name: 'battery', label: 'Заряд %', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Как новый','Б/у','Не работает'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Электроника-Ноутбуки': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'ram', label: 'ОЗУ ГБ', type: 'number' },
    { name: 'ssd', label: 'SSD ГБ', type: 'number' },
    { name: 'size', label: 'Диагональ ″', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Одежда унисекс базовая
  'Одежда-Толстовки': [
    { name: 'title', label: 'Название', required: true },
    { name: 'size', label: 'Размер', type: 'select', options: ['XS','S','M','L','XL'] },
    { name: 'color', label: 'Цвет' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Велосипеды
  'Спорт-Велосипеды': [
    { name: 'title', label: 'Марка/модель', required: true },
    { name: 'type', label: 'Тип', type: 'select', options: ['Горный','Шоссе','Городской','BMX'] },
    { name: 'wheel', label: 'Колесо ″', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Услуги - ремонт
  'Ремонт и строительство-Электромонтаж': [
    { name: 'title', label: 'Название услуги', required: true },
    { name: 'experience', label: 'Опыт лет', type: 'number' },
    { name: 'warranty', label: 'Гарантия', type: 'select', options: ['Да','Нет'] },
    { name: 'price', label: 'Цена от (€)', type: 'number' },
  ],
};

// Field schemas for dynamic form
const FIELD_SCHEMAS = {
  // Одежда
  'Одежда-Футболки': [
    { name: 'title', label: 'Название', required: true },
    { name: 'size', label: 'Размер', type: 'select', options: ['XS','S','M','L','XL'] },
    { name: 'color', label: 'Цвет' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Недвижимость
  'Квартиры-Аренда': [
    { name: 'title', label: 'Название', required: true },
    { name: 'area', label: 'Площадь м²', type: 'number', required: true },
    { name: 'rooms', label: 'Комнат', type: 'number' },
    { name: 'floor', label: 'Этаж', type: 'number' },
    { name: 'yearBuilt', label: 'Год постройки', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новая','Хорошая','Нужен ремонт'] },
    { name: 'furnished', label: 'Меблировка', type: 'select', options: ['Полностью','Частично','Без мебели'] },
    { name: 'parking', label: 'Парковка', type: 'select', options: ['Есть','Нет'] },
    { name: 'price', label: 'Цена/мес (€)', type: 'number', required: true },
  ],
  'Квартиры-Продажа': [
    { name: 'title', label: 'Название', required: true },
    { name: 'area', label: 'Площадь м²', type: 'number', required: true },
    { name: 'rooms', label: 'Комнат', type: 'number' },
    { name: 'floor', label: 'Этаж', type: 'number' },
    { name: 'yearBuilt', label: 'Год постройки', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новая','Хорошая','Нужен ремонт'] },
    { name: 'furnished', label: 'Меблировка', type: 'select', options: ['Полностью','Частично','Без мебели'] },
    { name: 'parking', label: 'Парковка', type: 'select', options: ['Есть','Нет'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // --- Остальная недвижимость ---
  'Дома-Аренда': [
    { name: 'title', label: 'Название', required: true },
    { name: 'area', label: 'Площадь м²', type: 'number', required: true },
    { name: 'landArea', label: 'Участок сот.', type: 'number' },
    { name: 'rooms', label: 'Комнат', type: 'number' },
    { name: 'floors', label: 'Этажей', type: 'number' },
    { name: 'yearBuilt', label: 'Год постройки', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новая','Хорошая','Нужен ремонт'] },
    { name: 'furnished', label: 'Меблировка', type: 'select', options: ['Полностью','Частично','Без мебели'] },
    { name: 'parking', label: 'Парковка', type: 'select', options: ['Гараж','Навес','Нет'] },
    { name: 'price', label: 'Цена/мес (€)', type: 'number', required: true },
  ],
  'Дома-Продажа': [
    { name: 'title', label: 'Название', required: true },
    { name: 'area', label: 'Площадь м²', type: 'number', required: true },
    { name: 'landArea', label: 'Участок сот.', type: 'number' },
    { name: 'rooms', label: 'Комнат', type: 'number' },
    { name: 'floors', label: 'Этажей', type: 'number' },
    { name: 'yearBuilt', label: 'Год постройки', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новая','Хорошая','Нужен ремонт'] },
    { name: 'parking', label: 'Парковка', type: 'select', options: ['Гараж','Навес','Нет'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Коммерческая недвижимость-Аренда': [
    { name: 'title', label: 'Тип помещения', required: true },
    { name: 'area', label: 'Площадь м²', type: 'number', required: true },
    { name: 'floor', label: 'Этаж', type: 'number' },
    { name: 'purpose', label: 'Назначение', type: 'text' },
    { name: 'parking', label: 'Парковка', type: 'select', options: ['Есть','Нет'] },
    { name: 'price', label: 'Цена/мес (€)', type: 'number', required: true },
  ],
  'Коммерческая недвижимость-Продажа': [
    { name: 'title', label: 'Тип помещения', required: true },
    { name: 'area', label: 'Площадь м²', type: 'number', required: true },
    { name: 'floor', label: 'Этаж', type: 'number' },
    { name: 'purpose', label: 'Назначение', type: 'text' },
    { name: 'parking', label: 'Парковка', type: 'select', options: ['Есть','Нет'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Земельные участки': [
    { name: 'title', label: 'Название', required: true },
    { name: 'area', label: 'Площадь сот.', type: 'number', required: true },
    { name: 'purpose', label: 'Назначение', type: 'select', options: ['ИЖС','Сельхоз','Коммерция','Дача'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Гаражи и парковочные места': [
    { name: 'title', label: 'Тип', required: true },
    { name: 'area', label: 'Площадь м²', type: 'number' },
    { name: 'secured', label: 'Охрана', type: 'select', options: ['Да','Нет'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Обмен': [
    { name: 'title', label: 'Описание обмена', required: true },
    { name: 'area', label: 'Площадь м²', type: 'number' },
    { name: 'rooms', label: 'Комнат', type: 'number' },
    { name: 'floor', label: 'Этаж', type: 'number' },
  ],
  // Транспорт
  'Легковые автомобили': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'year', label: 'Год выпуска', type: 'number' },
    { name: 'mileage', label: 'Пробег км', type: 'number' },
    { name: 'fuel', label: 'Топливо', type: 'select', options: ['Бензин', 'Дизель', 'Гибрид', 'Электро'] },
    { name: 'transmission', label: 'КПП', type: 'select', options: ['МКПП', 'АКПП', 'Робот', 'Вариатор'] },
    { name: 'body', label: 'Кузов', type: 'select', options: ['Седан','Хэтчбек','Универсал','Кроссовер','Внедорожник','Купе','Кабриолет','Минивэн'] },
    { name: 'drive', label: 'Привод', type: 'select', options: ['FWD','RWD','AWD'] },
    { name: 'engineVolume', label: 'Объём л', type: 'number' },
    { name: 'power', label: 'Мощность HP', type: 'number' },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Мотоциклы и скутеры': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'year', label: 'Год выпуска', type: 'number' },
    { name: 'mileage', label: 'Пробег км', type: 'number' },
    { name: 'engine', label: 'Объём двигателя cc', type: 'number' },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Грузовики и спецтехника': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'year', label: 'Год выпуска', type: 'number' },
    { name: 'mileage', label: 'Пробег км', type: 'number' },
    { name: 'capacity', label: 'Грузоподъёмность т', type: 'number' },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Водный транспорт': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'year', label: 'Год выпуска', type: 'number' },
    { name: 'length', label: 'Длина м', type: 'number' },
    { name: 'engine', label: 'Двигатель HP', type: 'number' },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Электроника
  'Электроника-Смартфоны': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'memory', label: 'Память ГБ', type: 'select', options: ['32','64','128','256','512'] },
    { name: 'battery', label: 'Заряд %', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Как новый','Б/у','Не работает'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Электроника-Ноутбуки': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'ram', label: 'ОЗУ ГБ', type: 'number' },
    { name: 'ssd', label: 'SSD ГБ', type: 'number' },
    { name: 'size', label: 'Диагональ ″', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Одежда унисекс базовая
  'Одежда-Толстовки': [
    { name: 'title', label: 'Название', required: true },
    { name: 'size', label: 'Размер', type: 'select', options: ['XS','S','M','L','XL'] },
    { name: 'color', label: 'Цвет' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Велосипеды
  'Спорт-Велосипеды': [
    { name: 'title', label: 'Марка/модель', required: true },
    { name: 'type', label: 'Тип', type: 'select', options: ['Горный','Шоссе','Городской','BMX'] },
    { name: 'wheel', label: 'Колесо ″', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Услуги - ремонт
  'Ремонт и строительство-Электромонтаж': [
    { name: 'title', label: 'Название услуги', required: true },
    { name: 'experience', label: 'Опыт лет', type: 'number' },
    { name: 'warranty', label: 'Гарантия', type: 'select', options: ['Да','Нет'] },
    { name: 'price', label: 'Цена от (€)', type: 'number' },
  ],
// --- Aliases (deepest level) ---
  'Смартфоны': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'memory', label: 'Память ГБ', type: 'select', options: ['32','64','128','256','512'] },
    { name: 'battery', label: 'Заряд %', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Как новый','Б/у','Не работает'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Ноутбуки': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'ram', label: 'ОЗУ ГБ', type: 'number' },
    { name: 'ssd', label: 'SSD ГБ', type: 'number' },
    { name: 'size', label: 'Диагональ ″', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Толстовки': [
    { name: 'title', label: 'Название', required: true },
    { name: 'size', label: 'Размер', type: 'select', options: ['XS','S','M','L','XL'] },
    { name: 'color', label: 'Цвет' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Женская одежда': [
    { name: 'title', label: 'Название', required: true },
    { name: 'size', label: 'Размер', type: 'select', options: ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'] },
    { name: 'color', label: 'Цвет' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Мужская одежда': [
    { name: 'title', label: 'Название', required: true },
    { name: 'size', label: 'Размер', type: 'select', options: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'] },
    { name: 'color', label: 'Цвет' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Обувь': [
    { name: 'title', label: 'Название', required: true },
    { name: 'size', label: 'Размер EU', type: 'number' },
    { name: 'color', label: 'Цвет' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Велосипеды': [
    { name: 'title', label: 'Марка/модель', required: true },
    { name: 'type', label: 'Тип', type: 'select', options: ['Горный','Шоссе','Городской','BMX'] },
    { name: 'wheel', label: 'Колесо ″', type: 'number' },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Бытовая техника и электроника новое
  'Телевизоры': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'diagonal', label: 'Диагональ ″', type: 'number' },
    { name: 'format', label: 'Разрешение', type: 'select', options: ['HD','Full HD','4K','8K'] },
    { name: 'smart', label: 'Smart TV', type: 'select', options: ['Да','Нет'] },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Фотоаппараты': [
    { name: 'title', label: 'Марка и модель', required: true },
    { name: 'matrix', label: 'Матрица MP', type: 'number' },
    { name: 'mount', label: 'Крепление объектива', },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Б/у'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  // Дом и сад
  'Мебель': [
    { name: 'title', label: 'Тип мебели', required: true },
    { name: 'material', label: 'Материал', type: 'select', options: ['Дерево','МДФ','Металл','Пластик','Стекло'] },
    { name: 'condition', label: 'Состояние', type: 'select', options: ['Новый','Как новый','Б/у'] },
    { name: 'length', label: 'Длина см', type: 'number' },
    { name: 'width', label: 'Ширина см', type: 'number' },
    { name: 'height', label: 'Высота см', type: 'number' },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Строительные материалы': [
    { name: 'title', label: 'Название материала', required: true },
    { name: 'category', label: 'Категория', type: 'select', options: ['Кирпич','Бетон','Пиломатериалы','Утеплитель','Кровля','Сухие смеси'] },
    { name: 'quantity', label: 'Количество', type: 'number' },
    { name: 'unit', label: 'Ед. изм.', type: 'select', options: ['шт','кг','т','м','м³'] },
    { name: 'price', label: 'Цена (€)', type: 'number', required: true },
  ],
  'Электромонтаж': [
    { name: 'title', label: 'Название услуги', required: true },
    { name: 'experience', label: 'Опыт лет', type: 'number' },
    { name: 'warranty', label: 'Гарантия', type: 'select', options: ['Да','Нет'] },
    { name: 'price', label: 'Цена от (€)', type: 'number' },
  ],
};

const DEFAULT_FIELDS = [
  { name: 'title', label: 'Название', required: true },
  { name: 'description', label: 'Описание', type: 'textarea' },
  { name: 'price', label: 'Цена (€)', type: 'number', required: true },
];

export default function Create() {
  const navigate = useNavigate();
  const [country, setCountry] = useState('');
  const countryMap = { 'Латвия':'LV', 'Литва':'LT', 'Эстония':'EE' };
  const countryOptions = Object.keys(countryMap);
  const selectedCountryLabel = Object.entries(countryMap).find(([,code])=>code===country)?.[0] || '';
  // moved navigate above
    const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [subSubcategory, setSubSubcategory] = useState('');
  const [formData, setFormData] = useState({});
  const [photos, setPhotos] = useState([]);

  const handleCategoryChange = value => {
    setCategory(value);
    setSubcategory('');
    setSubSubcategory('');
  };

  const handleSubcategoryChange = value => {
    setSubcategory(value);
    setSubSubcategory('');
  };

  const handleFieldChange = (name, val) => {
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  // Для категорий с 3 уровнем составляем ключ вида "Подкатегория-Подраздел" чтобы выбрать правильную схему
  const selectedKey = subSubcategory ? `${subcategory}-${subSubcategory}` : subcategory;
  const hasThirdLevel = (subSubcategories[subcategory] || []).length > 0;
  const baseFields = FIELD_SCHEMAS[selectedKey] || [];
  const fields = [...baseFields, ...DEFAULT_FIELDS.filter(df => !baseFields.some(bf => bf.name === df.name))];

  const handlePublish = async () => {
    // Simple required validation
    const missing = fields.filter(f => f.required && !formData[f.name]);
    if (!country) missing.push({name:'country'});
    if (missing.length) {
      alert('Заполните обязательные поля');
      return;
    }
        try {
            const uploadedUrls = photos.map(p => p.url);
      // submit product
      const body = {
        ...formData,
        category,
        subcategory,
        subSubcategory,
        country,
        images: uploadedUrls,
      };
      const res = await fetch(`${API}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('API error');
      const product = await res.json();
      alert('Объявление опубликовано!');
      console.log('Created product', product);
      navigate('/');
    } catch (err) {
      console.error(err);
      alert('Не удалось опубликовать. Попробуйте ещё раз.');
    }
  };

  return (
    <div className="create-wrapper">
      <header className="create-header">
        <button className="back-btn" onClick={() => navigate('/')}>‹ Отменить</button>
        <h2 className="create-title">Создать объявление</h2>
      </header>

      <label className="field-label">Страна *</label>
      <DropdownSelect
        options={countryOptions}
        value={selectedCountryLabel}
        onChange={label=>setCountry(countryMap[label])}
        placeholder="Выберите страну"
      />

      {country && (
      <>
        <label className="field-label">Выберите категорию</label>
        <CategorySelector value={category} onChange={handleCategoryChange} placeholder="Категория" />
      </>
      )}

      {/* Подкатегория 2-го уровня */}
      {category && (
        <>
          <label className="field-label">Выберите раздел</label>
          <DropdownSelect options={subcategories[category] || []} value={subcategory} onChange={handleSubcategoryChange} placeholder="-- Раздел --" />
        </>
      )}

      {/* Подкатегория 3-го уровня */}
      {subcategory && (subSubcategories[subcategory] || []).length > 0 && (
        <>
          <label className="field-label">Выберите подраздел</label>
          <DropdownSelect options={subSubcategories[subcategory] || []} value={subSubcategory} onChange={setSubSubcategory} placeholder="-- Подраздел --" />
        </>
      )}

      {/* Dynamic fields */}
      {subcategory && (!hasThirdLevel || subSubcategory) && (
        <>
          <h3 className="create-title" style={{fontSize: '18px'}}>Фотографии</h3>
          <PhotoUploader photos={photos} onChange={setPhotos} />
          <h3 className="create-title" style={{fontSize: '18px', marginTop:'16px'}}>Детали</h3>
          
          {fields.map(field => (
            <DynamicField key={field.name} field={field} value={formData[field.name]} onChange={handleFieldChange} />
          ))}
          <button className="primary-btn" onClick={handlePublish}>Опубликовать</button>
        </>
      )}
    </div>
  );
}

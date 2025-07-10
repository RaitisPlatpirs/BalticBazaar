import React, { useEffect, useState } from 'react';
import { API } from '../api';
import { useNavigate, useLocation } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import electronicsIcon from '../assets/icons/categories/electronics.png';
import fashionIcon from '../assets/icons/categories/fashion.png';
import homeIcon from '../assets/icons/categories/home_garden.png';
import transportIcon from '../assets/icons/categories/transport.png';
import hobbyIcon from '../assets/icons/categories/hobby.png';
import kidsIcon from '../assets/icons/categories/kids.png';
import servicesIcon from '../assets/icons/categories/services.png';
import realEstateIcon from '../assets/icons/categories/real_estate.png';
import jobsIcon from '../assets/icons/categories/jobs.png';
import otherIcon from '../assets/icons/categories/other.png';
import './Search.css';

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

const icons = {
  'Электроника': electronicsIcon,
  'Мода и Стиль': fashionIcon,
  'Для дома и сада': homeIcon,
  'Транспорт': transportIcon,
  'Хобби, Отдых и Спорт': hobbyIcon,
  'Детский мир': kidsIcon,
  'Услуги': servicesIcon,
  'Недвижимость': realEstateIcon,
  'Работа': jobsIcon,
  'Прочее': otherIcon,
};

function SearchBar({ value, onChange, suggestions, onSelectSuggestion }) {
  return (
    <div className="search-wrapper">
      <input
        className="search-input"
        placeholder="Поиск по названию..."
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      {suggestions.length > 0 && (
        <div className="suggestions-scroll">
          {suggestions.map(s => (
            <button key={s.id} className="suggestion-chip" onClick={() => onSelectSuggestion(s)}>{s.title}</button>
          ))}
        </div>
      )}
    </div>
  );
}


// Mapping of 2nd-level subcategories for each top-level category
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
};

// Mapping of 3rd-level sub-subcategories for each 2nd-level subcategory
const subSubcategories = {
  'Мобильные телефоны и аксессуары': [
    'Смартфоны',
    'Кнопочные телефоны',
    'Аксессуары',
  ],
  'Компьютеры и комплектующие': [
    'Ноутбуки',
    'Настольные ПК',
    'Мониторы',
    'Аксессуары',
    'Комплектующие',
  ],
  'Аудио и Видео': [
    'Телевизоры',
    'Домашние кинотеатры',
    'Аудиосистемы',
    'Наушники',
  ],
  'Фото- и Видеотехника': [
    'Фотоаппараты',
    'Видеокамеры',
    'Аксессуары',
  ],
  'Бытовая техника': [
    'Большая',
    'Мелкая',
  ],
  'Игровые приставки и игры': [
    'Приставки',
    'Игры',
    'Аксессуары',
  ],
  'Офисная техника': [
    'Принтеры',
    'Сканеры',
    'Проекторы',
  ],
  'Портативная электроника': [
    'Смарт-часы',
  ],
  'Инструменты и оборудование': [
    'Электроинструменты',
    'Измерительные приборы',
  ],
  'Женская одежда': [
    'Верхняя одежда',
    'Платья',
    'Юбки',
    'Брюки',
    'Джинсы',
    'Свитеры',
    'Рубашки',
    'Футболки',
    'Белье',
  ],
  'Мужская одежда': [
    'Верхняя одежда',
    'Костюмы',
    'Брюки',
    'Джинсы',
    'Свитеры',
    'Рубашки',
    'Футболки',
    'Белье',
  ],
  'Обувь': [
    'Женская',
    'Мужская',
    'Детская',
  ],
  'Аксессуары': [
    'Сумки',
    'Рюкзаки',
    'Кошельки',
    'Ремни',
    'Шарфы',
    'Перчатки',
    'Шляпы',
    'Ювелирные изделия',
    'Бижутерия',
  ],
  // Home & Garden deep lists
  'Декор и Интерьер': [
    'Картины',
    'Зеркала',
    'Вазы',
    'Светильники',
    'Подушки',
    'Пледы',
  ],
  'Текстиль': [
    'Постельное белье',
    'Полотенца',
    'Шторы',
  ],
  'Растения и товары для сада': [
    'Комнатные растения',
    'Садовый инвентарь',
    'Семена',
    'Рассада',
  ],
  'Строительство и ремонт': [
    'Материалы',
    'Инструменты',
  ],
  // Transport deep lists
  'Водный транспорт': [
    'Лодки',
    'Яхты',
  ],
  'Запчасти и аксессуары': [
    'Автомобильные',
    'Мотоциклетные',
    'Велосипедные',
  ],
  // Hobby deep lists
  'Спорт': [
    'Тренажеры',
    'Спортивная одежда',
    'Инвентарь для командных видов спорта',
    'Инвентарь для зимних видов спорта',
    'Инвентарь для водного спорта',
  ],
  'Музыкальные инструменты': [
    'Гитары',
    'Фортепиано',
    'Барабаны',
    'Духовые',
    'Смычковые',
  ],
  'Коллекционирование': [
    'Монеты',
    'Марки',
    'Значки',
    'Антиквариат',
  ],
  'Искусство': [
    'Картины',
    'Скульптуры',
  ],
  'Туризм и кемпинг': [
    'Палатки',
    'Спальные мешки',
    'Рюкзаки',
    'Снаряжение для походов',
  ],
  'Зоотовары': [
    'Корма',
    'Аксессуары',
    'Клетки',
    'Аквариумы',
  ],
  // Services deep lists
  'Ремонт и строительство': [
    'Электромонтаж',
    'Сантехника',
    'Отделка',
    'Ремонт бытовой техники',
    'Мелкий бытовой ремонт',
    'Строительные работы',
  ],
  'Красота и здоровье': [
    'Парикмахерские услуги',
    'Маникюр/Педикюр',
    'Массаж',
    'Косметология',
    'Фитнес-тренировки',
  ],
  'Образование и курсы': [
    'Репетиторство',
    'Языковые курсы',
    'IT-курсы',
    'Музыкальные уроки',
    'Спортивные секции',
  ],
  'Транспортные услуги': [
    'Грузоперевозки',
    'Пассажирские перевозки',
    'Такси',
    'Автосервис',
    'Переезды',
  ],
  'IT-услуги': [
    'Разработка сайтов',
    'Дизайн',
    'SMM/SEO',
  ],
  'Фото и видеоуслуги': [
    'Фотосессии',
    'Видеосъемка',
    'Редактирование фото/видео',
  ],
  // Real estate deep lists
  'Квартиры': [
    'Продажа',
    'Аренда',
  ],
  'Дома': [
    'Продажа',
    'Аренда',
  ],
  'Коммерческая недвижимость': [
    'Продажа',
    'Аренда',
  ],
  // Work deep lists
  'Поиск сотрудников': [
    'IT и Разработка',
    'Продажи и Маркетинг',
    'Производство и Строительство',
    'Сфера услуг и HoReCa',
    'Административный персонал',
    'Финансы и Бухгалтерия',
    'Медицина и Фармацевтика',
    'Логистика и Склад',
    'Образование и Наука',
    'Без опыта и Студенты',
    'Юриспруденция',
    'Другие сферы',
  ],
  'Поиск работы': [
    'IT и Разработка',
    'Продажи и Маркетинг',
    'Производство и Строительство',
    'Сфера услуг и HoReCa',
    'Административный персонал',
    'Финансы и Бухгалтерия',
    'Медицина и Фармацевтика',
    'Логистика и Склад',
    'Образование и Наука',
    'Без опыта и Студенты',
    'Юриспруденция',
    'Другие сферы',
  ],
  // Kids deep lists
  'Игрушки': [
    'Для младенцев',
    'Развивающие',
    'Конструкторы',
    'Настольные игры',
    'Мягкие игрушки',
  ],
  'Мебель для детской': [
    'Кроватки',
    'Столики',
    'Стульчики для кормления',
  ],
  'Товары для школы и творчества': [
    'Канцтовары',
    'Ранцы',
    'Учебники',
  ],
};

function SubCategoryButtons({ cat, currentSub, onSelectLevel2, onBack }) {
  if (!cat || !subcategories[cat]) return null;

  return (
    <div className="subcategory-list">
      <button className="back-btn" onClick={onBack}>‹ Все категории</button>
      {subcategories[cat].map(sc => (
        <button
          key={sc}
          className={sc === currentSub ? 'subcat-btn active' : 'subcat-btn'}
          onClick={() => onSelectLevel2(sc === currentSub ? '' : sc)}
        >
          {sc}
        </button>
      ))}
    </div>
  );
}

function CategoryButtons({ current, onSelect }) {
  if (current) return null;
  return (
    <div className="category-list">
      {categories.map(cat => (
        <button
          key={cat}
          className={cat === current ? 'cat-btn active' : 'cat-btn'}
          onClick={() => onSelect(cat === current ? '' : cat)}
        >
          <span className="cat-content"><img src={icons[cat]} alt="icon" />{cat}</span>
          <span className="arrow">›</span>
        </button>
      ))}
    </div>
  );
}

export default function Search() {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState(''); // 2nd level
  const [deepCategory, setDeepCategory] = useState(''); // 3rd level

  // initialize from URL once
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category') || '';
    const sub = params.get('sub') || '';
    if (cat) setCategory(cat);
    if (sub) {
      // if sub is actually deep level
      const parent = Object.keys(subSubcategories).find(key => subSubcategories[key]?.includes(sub));
      if (parent) {
        setSubCategory(parent);
        setDeepCategory(sub);
      } else {
        setSubCategory(sub);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [products, setProducts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (category) params.append('category', category);
    if (deepCategory) {
      params.append('sub', deepCategory);
    } else if (subCategory) {
      params.append('sub', subCategory);
    }
    const countrySel = localStorage.getItem('country') || 'BA';
    if (countrySel !== 'BA') params.append('country', countrySel);

    const qs = params.toString();
    // update URL without adding to history
    if (qs !== location.search.slice(1)) {
      navigate({ pathname: '/search', search: qs }, { replace: true });
    }

    // Do not load all products when nothing selected
    if (!query && !category && !subCategory && !deepCategory) {
      setProducts([]);
      return;
    }

    fetch(`${API}/api/products?${qs}`)
      .then(r => r.json())
      .then(setProducts)
      .catch(() => {});
  }, [query, category, subCategory, deepCategory, location.search]);

  // suggestions fetch
  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }
    const params = new URLSearchParams();
    params.append('query', query);
    const countrySel = localStorage.getItem('country') || 'BA';
    if (countrySel !== 'BA') params.append('country', countrySel);
    fetch(`${API}/api/products?limit=15&${params.toString()}`)
      .then(r=>r.json())
      .then(setSuggestions)
      .catch(()=>{});
  }, [query]);

  return (
    <div className="search-page">
      <h2 className="search-title">{category || 'Поиск'}</h2>
      <SearchBar
          value={query}
          onChange={setQuery}
          suggestions={suggestions}
          onSelectSuggestion={(p)=>navigate(`/product/${p.id}`)}
        />

      <CategoryButtons
        current={category}
        onSelect={(c) => {
          setCategory(c);
          setSubCategory('');
          setDeepCategory('');
        }}
      />

      {(!subCategory || !subSubcategories[subCategory]) && (
        <SubCategoryButtons
          cat={category}
          currentSub={subCategory}
          onSelectLevel2={(sc) => {
            // If this subcategory has 3rd-level children, drill down, otherwise treat as final
            if (subSubcategories[sc]) {
               setSubCategory(sc);
               setDeepCategory('');
             } else {
               // leaf -> navigate to category page
               navigate(`/category/${encodeURIComponent(sc)}`);
             }
          }}
          onBack={() => {
            setCategory('');
            setSubCategory('');
            setDeepCategory('');
          }}
        />
      )}

      {/* 3rd-level buttons */}
      {subCategory && subSubcategories[subCategory] && (
        <div className="subcategory-list">
          <button className="back-btn" onClick={() => { setDeepCategory(''); setSubCategory(''); }}>‹ {category}</button>
          {subSubcategories[subCategory].map((ssc) => (
            <button
              key={ssc}
              className={ssc === deepCategory ? 'subcat-btn active' : 'subcat-btn'}
               onClick={() => {
                 navigate(`/category/${encodeURIComponent(ssc)}`);
               }}
            >
              {ssc}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

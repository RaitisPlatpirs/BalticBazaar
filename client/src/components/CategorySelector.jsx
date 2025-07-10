import React, { useEffect, useRef, useState } from 'react';
import './CategorySelector.css';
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

const OPTIONS = [
  { label: 'Электроника', icon: electronicsIcon },
  { label: 'Мода и Стиль', icon: fashionIcon },
  { label: 'Для дома и сада', icon: homeIcon },
  { label: 'Транспорт', icon: transportIcon },
  { label: 'Хобби, Отдых и Спорт', icon: hobbyIcon },
  { label: 'Детский мир', icon: kidsIcon },
  { label: 'Услуги', icon: servicesIcon },
  { label: 'Недвижимость', icon: realEstateIcon },
  { label: 'Работа', icon: jobsIcon },
  { label: 'Прочее', icon: otherIcon },
];

export default function CategorySelector({ value, onChange, placeholder = 'Категория' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const selected = OPTIONS.find(o => o.label === value) || null;

  // click outside closes
  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="category-select" ref={ref}>
      <button type="button" className="category-select__toggle" onClick={() => setOpen(p=>!p)}>
        {selected && <img src={selected.icon} alt="" className="cat-icon" />}
        <span className="category-select__label">{selected ? selected.label : placeholder}</span>
        <span className={`icon-chevron ${open? 'open':''}`} aria-hidden>▼</span>
      </button>
      {open && (
        <ul className="category-select__list">
          {OPTIONS.map(opt => (
            <li key={opt.label} className="category-select__item" onClick={() => {onChange(opt.label); setOpen(false);}}>
              <img src={opt.icon} alt="" className="cat-icon" />
              {opt.label}
              {value && opt.label === value && <span className="check" aria-hidden>✓</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

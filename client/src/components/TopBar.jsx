import React, { useState } from 'react';
import './TopBar.css';

export default function TopBar() {
  const defaultCountry = localStorage.getItem('countryFilter') || 'all';
  const [country, setCountry] = useState(defaultCountry);
  const [lang, setLang] = useState('ru');

  return (
    <header className="top-bar">
      <select value={country} onChange={(e)=>{
            const val=e.target.value;
            setCountry(val);
            localStorage.setItem('countryFilter',val);
            window.dispatchEvent(new Event('countryFilterChanged'));
          }} className="select country-select">
        <option value="all">Прибалтика</option>
        <option value="lv">Латвия</option>
        <option value="ee">Эстония</option>
        <option value="lt">Литва</option>
      </select>

      <select value={lang} onChange={(e) => setLang(e.target.value)} className="select lang-select">
        <option value="ru">RU</option>
        <option value="lv">LV</option>
        <option value="en">ENG</option>
      </select>
    </header>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import './CountrySelector.css';

const OPTIONS = [
  { code: 'LV', label: 'Латвия', emoji: '🇱🇻' },
  { code: 'LT', label: 'Литва', emoji: '🇱🇹' },
  { code: 'EE', label: 'Эстония', emoji: '🇪🇪' },
  { code: 'BA', label: 'Прибалтика', emoji: '🌍' },
];

export default function CountrySelector({ onChange }) {
  const [selected, setSelected] = useState(OPTIONS[0]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // restore saved value
  useEffect(() => {
    const saved = localStorage.getItem('country');
    if (saved) {
      const opt = OPTIONS.find((o) => o.code === saved);
      if (opt) setSelected(opt);
    }
  }, []);

  // persist selection & propagate
  useEffect(() => {
    localStorage.setItem('country', selected.code);
    window.dispatchEvent(new Event('countryChanged'));
    if (onChange) onChange(selected.code);
  }, [selected, onChange]);

  // close on click outside
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="country-select" ref={ref}>
      <button
        type="button"
        className="country-select__toggle"
        onClick={() => setOpen((p) => !p)}
      >
        <span className="icon-pin" aria-hidden>📍</span>
        <span className="country-select__label">{selected.label}</span>
        <span
          className={`icon-chevron ${open ? 'open' : ''}`}
          aria-hidden
        >
          ▼
        </span>
      </button>
      {open && (
        <ul className="country-select__list">
          {OPTIONS.map((opt) => (
            <li
              key={opt.code}
              className={`country-select__item ${{
                active: opt.code === selected.code,
              }}`}
              onClick={() => {
                setSelected(opt);
                setOpen(false);
              }}
            >
              <span className="flag" aria-hidden>{opt.emoji}</span>
              {opt.label}
              {opt.code === selected.code && <span className="check" aria-hidden>✓</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

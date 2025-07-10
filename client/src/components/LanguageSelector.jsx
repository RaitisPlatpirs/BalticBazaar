import React, { useEffect, useRef, useState } from 'react';
import './LanguageSelector.css';

const OPTIONS = [
  { code: 'RU', label: 'RU' },
  { code: 'EN', label: 'EN' },
  { code: 'LV', label: 'LV' },
  { code: 'LT', label: 'LT' },
  { code: 'EE', label: 'EE' },
];

export default function LanguageSelector({ onChange }) {
  const [selected, setSelected] = useState(OPTIONS[0]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem('lang');
    if (saved) {
      const opt = OPTIONS.find((o) => o.code === saved);
      if (opt) setSelected(opt);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('lang', selected.code);
    if (onChange) onChange(selected.code);
  }, [selected, onChange]);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="lang-select" ref={ref}>
      <button
        type="button"
        className="lang-select__toggle"
        onClick={() => setOpen((p) => !p)}
      >
        <span className="lang-select__label">{selected.label}</span>
        <span className={`icon-chevron ${open ? 'open' : ''}`}>▼</span>
      </button>
      {open && (
        <ul className="lang-select__list">
          {OPTIONS.map((opt) => (
            <li
              key={opt.code}
              className={`lang-select__item ${opt.code === selected.code ? 'active' : ''}`}
              onClick={() => {
                setSelected(opt);
                setOpen(false);
              }}
            >
              {opt.label}
              {opt.code === selected.code && <span className="check">✓</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import './DropdownSelect.css';

export default function DropdownSelect({ options = [], value, onChange, placeholder = 'Выбрать' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const selected = options.find(o => o === value) || null;

  // click outside closes
  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!options.length) return null;

  return (
    <div className="dropdown-select" ref={ref}>
      <button type="button" className="dropdown-select__toggle" onClick={() => setOpen(p=>!p)}>
        <span className="dropdown-select__label">{selected || placeholder}</span>
        <span className={`icon-chevron ${open? 'open':''}`} aria-hidden>▼</span>
      </button>
      {open && (
        <ul className="dropdown-select__list">
          {options.map(opt => (
            <li key={opt} className="dropdown-select__item" onClick={() => {onChange(opt); setOpen(false);}}>
              {opt}
              {opt === value && <span className="check" aria-hidden>✓</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

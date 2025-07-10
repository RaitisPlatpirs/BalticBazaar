import React from 'react';
import './DynamicField.css';

export default function DynamicField({ field, value, onChange }) {
  const { name, label, type = 'text', options = [], required } = field;

  const handle = (e) => {
    onChange(name, e.target.value);
  };

  return (
    <div className="dyn-field">
      <label className="field-label" htmlFor={name}>
        {label}
        {required && <span className="req">*</span>}
      </label>
      {type === 'select' ? (
        <select id={name} className="input-field" value={value || ''} onChange={handle} required={required}>
          <option value="" disabled>
            -- Выберите --
          </option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea id={name} className="input-field" value={value || ''} onChange={handle} rows={4} required={required} />
      ) : (
        <input
          id={name}
          className="input-field"
          type={type}
          value={value || ''}
          onChange={handle}
          required={required}
        />
      )}
    </div>
  );
}

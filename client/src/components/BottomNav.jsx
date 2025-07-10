import React from 'react';
import { NavLink } from 'react-router-dom';
import './BottomNav.css';

export default function BottomNav() {
  const items = [
    { to: '/', label: 'Главная', icon: (<img src="https://cdn-icons-png.flaticon.com/512/1946/1946436.png" alt="home" className="icon-img" />) },
    { to: '/search', label: 'Поиск', icon: '🔍' },
    { to: '/create', label: 'Продать', icon: '➕' },
    { to: '/profile', label: 'Профиль', icon: '👤' },
  ];
  return (
    <nav className="bottom-nav">
      {items.map((it) => (
        <NavLink key={it.to} to={it.to} className="nav-item">
          <span className="icon">{it.icon}</span>
          <span className="label">{it.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

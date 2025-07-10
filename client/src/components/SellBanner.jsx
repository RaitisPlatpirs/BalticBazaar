import React from 'react';
import { useNavigate } from 'react-router-dom';
import './SellBanner.css';

export default function SellBanner() {
  const navigate = useNavigate();
  return (
    <div className="sell-banner">
      <span className="logo-text">Bazaar</span>
      <button
        type="button"
        className="sell-btn"
        onClick={() => navigate('/create')}
      >
        <span className="plus-icon">+</span>
        Продать
      </button>
    </div>
  );
}

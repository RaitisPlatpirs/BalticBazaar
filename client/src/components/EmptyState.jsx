import React from 'react';
import ghost from '../assets/not_found/ghost.png';

export default function EmptyState({ text = 'Ничего не найдено' }) {
  return (
    <div className="empty-state">
      <img src={ghost} alt="empty" />
      <p>{text}</p>
    </div>
  );
}

import React, { useMemo } from 'react';
import './Profile.css';

export default function Profile() {
  const tgUser = useMemo(() => {
    const tg = window.Telegram?.WebApp;
    return tg?.initDataUnsafe?.user || {};
  }, []);

  const photo = tgUser.photo_url || 'https://via.placeholder.com/96?text=Avatar';
  const displayName = tgUser.first_name ? `${tgUser.first_name}${tgUser.last_name ? ' ' + tgUser.last_name : ''}` : (tgUser.username || 'Пользователь');

  return (
    <div className="profile-page">
      <img src={photo} alt="avatar" className="profile-avatar" />
      <div className="profile-username">{displayName}</div>

      <button className="profile-btn">Мои товары</button>
      <button className="profile-btn">Мои покупки</button>
      <button className="profile-btn">Настройки</button>
      <button className="profile-btn">Помощь</button>
    </div>
  );
}

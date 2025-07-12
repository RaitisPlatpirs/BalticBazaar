import React, { useState } from 'react';
import './PhotoUploader.css';
import { API } from '../api';

/**
 * Android-specific photo uploader that uses Telegram bot for photo collection
 * When user clicks "add photo" on Android, it sends a message to the bot
 * and shows a popup explaining the process
 */
export default function PhotoUploaderAndroidBot({ photos = [], onChange }) {
  const [showPopup, setShowPopup] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  
  const isTg = !!window?.Telegram?.WebApp;
  const tgUser = isTg ? window.Telegram?.WebApp?.initDataUnsafe?.user : null;

  const handleAddPhoto = async () => {
    if (!isTg || !tgUser) {
      console.error('Telegram WebApp or user not available');
      return;
    }

    setIsSendingMessage(true);
    
    try {
      // Send message to user via bot
      const message = `📸 <b>Добавьте фотографии для вашего объявления</b>

Для добавления фотографий к вашему объявлению, пожалуйста, отправьте их мне в этом чате.

<b>Инструкции:</b>
• Отправьте до 5 фотографий
• Поддерживаются форматы: JPG, PNG, GIF
• Максимальный размер: 20 МБ на фото

После отправки фотографий, вернитесь в приложение и нажмите "Обновить фотографии".`;

      const response = await fetch(`${API}/api/bot/send-message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: tgUser.id,
          message: message
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      // Show popup with explanation
      setShowPopup(true);
      
      // Try to open chat with bot
      if (window.Telegram?.WebApp?.openTelegramLink) {
        try {
          // This will open the chat with the bot
          window.Telegram.WebApp.openTelegramLink(`https://t.me/${window.Telegram.WebApp.initDataUnsafe.start_param || 'your_bot_username'}`);
        } catch (e) {
          console.log('Could not open Telegram link:', e);
        }
      }

    } catch (error) {
      console.error('Error sending message to bot:', error);
      alert('Ошибка при отправке сообщения. Попробуйте еще раз.');
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleRefreshPhotos = async () => {
    if (!isTg || !tgUser) {
      alert('Telegram WebApp не доступен');
      return;
    }

    try {
      const response = await fetch(`${API}/api/bot/user-photos/${tgUser.id}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch photos');
      }
      
      const data = await response.json();
      
      if (data.photos && data.photos.length > 0) {
        // Add bot photos to existing photos
        const botPhotos = data.photos.map(photo => ({
          url: photo.url,
          source: 'bot',
          timestamp: photo.timestamp
        }));
        
        // Merge with existing photos, avoiding duplicates
        const existingUrls = new Set(photos.map(p => p.url));
        const newPhotos = botPhotos.filter(photo => !existingUrls.has(photo.url));
        
        if (newPhotos.length > 0) {
          onChange(curr => [...curr, ...newPhotos]);
          alert(`✅ Добавлено ${newPhotos.length} новых фотографий!`);
        } else {
          alert('Новых фотографий не найдено. Убедитесь, что вы отправили фотографии боту.');
        }
      } else {
        alert('Фотографии не найдены. Отправьте фотографии боту и попробуйте снова.');
      }
    } catch (error) {
      console.error('Error fetching photos from bot:', error);
      alert('Ошибка при получении фотографий. Попробуйте еще раз.');
    }
  };

  const remove = (idx) => {
    const item = photos[idx];
    if (item?.url?.startsWith('blob:')) URL.revokeObjectURL(item.url);
    onChange(photos.filter((_, i) => i !== idx));
  };

  return (
    <div className="photo-uploader">
      {/* Explanation Popup */}
      {showPopup && (
        <div className="bot-popup-overlay" onClick={() => setShowPopup(false)}>
          <div className="bot-popup" onClick={(e) => e.stopPropagation()}>
            <div className="bot-popup-header">
              <h3>📸 Загрузка фотографий</h3>
              <button 
                className="bot-popup-close" 
                onClick={() => setShowPopup(false)}
              >
                ×
              </button>
            </div>
            <div className="bot-popup-content">
              <p><strong>Почему так происходит?</strong></p>
              <p>На Android устройствах в Telegram MiniApp есть ограничения на доступ к файловой системе. Поэтому мы используем бота для сбора фотографий.</p>
              
              <div className="bot-popup-steps">
                <p><strong>Как добавить фотографии:</strong></p>
                <ol>
                  <li>Нажмите "Открыть чат с ботом"</li>
                  <li>Отправьте фотографии боту</li>
                  <li>Вернитесь в приложение</li>
                  <li>Нажмите "Обновить фотографии"</li>
                </ol>
              </div>
              
              <div className="bot-popup-actions">
                <button 
                  className="bot-popup-btn primary"
                  onClick={() => {
                    setShowPopup(false);
                    if (window.Telegram?.WebApp?.openTelegramLink) {
                      try {
                        window.Telegram.WebApp.openTelegramLink(`https://t.me/${window.Telegram.WebApp.initDataUnsafe.start_param || 'your_bot_username'}`);
                      } catch (e) {
                        console.log('Could not open Telegram link:', e);
                      }
                    }
                  }}
                >
                  Открыть чат с ботом
                </button>
                <button 
                  className="bot-popup-btn secondary"
                  onClick={() => setShowPopup(false)}
                >
                  Понятно
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Existing Photos */}
      {photos.map((p, i) => (
        <div className="photo-thumb" key={i}>
          <img 
            src={p.url} 
            alt="preview" 
            onError={(e) => {
              console.error('Image load error:', p.url);
              e.target.style.display = 'none';
            }}
          />
          <button type="button" className="remove-btn" onClick={() => remove(i)}>×</button>
        </div>
      ))}

      {/* Add Photo Button */}
      {photos.length < 5 && (
        <div 
          className="add-photo"
          onClick={handleAddPhoto}
          style={{
            pointerEvents: isSendingMessage ? 'none' : 'auto',
            opacity: isSendingMessage ? 0.6 : 1
          }}
        >
          <span className="plus">+</span>
          <span className="txt">
            {isSendingMessage ? 'Отправка...' : 'Добавить фото'}
          </span>
        </div>
      )}

      {/* Refresh Photos Button */}
      {photos.length > 0 && (
        <div 
          className="refresh-photos"
          onClick={handleRefreshPhotos}
          style={{
            marginTop: '10px',
            padding: '8px 16px',
            backgroundColor: '#f0f0f0',
            border: '1px solid #ddd',
            borderRadius: '4px',
            textAlign: 'center',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          🔄 Обновить фотографии
        </div>
      )}
    </div>
  );
} 
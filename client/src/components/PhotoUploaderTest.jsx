import React, { useState } from 'react';
import PhotoUploader from './PhotoUploader';

/**
 * Test component to verify photo upload functionality
 */
export default function PhotoUploaderTest() {
  const [photos, setPhotos] = useState([]);
  const [environment, setEnvironment] = useState('');

  React.useEffect(() => {
    // Detect environment
    if (window?.Telegram?.WebApp) {
      setEnvironment('Telegram MiniApp');
    } else if (navigator.userAgent.includes('Mobile')) {
      setEnvironment('Mobile Browser');
    } else {
      setEnvironment('Desktop Browser');
    }
  }, []);

  const handlePhotosChange = (newPhotos) => {
    console.log('Photos changed:', newPhotos);
    setPhotos(newPhotos);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>Тест загрузки фотографий</h2>
      <p><strong>Среда:</strong> {environment}</p>
      <p><strong>Количество загруженных фото:</strong> {photos.length}/5</p>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>Инструкции:</h3>
        <ul>
          <li>Нажмите на "+" для добавления фотографий</li>
          <li>Можно загрузить до 5 фотографий</li>
          <li>Фотографии автоматически сжимаются при необходимости</li>
          <li>В Telegram MiniApp используется нативный выбор фотографий</li>
        </ul>
      </div>

      <PhotoUploader photos={photos} onChange={handlePhotosChange} />

      {photos.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3>Загруженные фотографии:</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {photos.map((photo, index) => (
              <div key={index} style={{ 
                border: '1px solid #ccc', 
                padding: '10px', 
                borderRadius: '8px',
                maxWidth: '200px'
              }}>
                <img 
                  src={photo.url} 
                  alt={`Photo ${index + 1}`} 
                  style={{ width: '100%', height: 'auto', borderRadius: '4px' }}
                />
                <p style={{ margin: '5px 0 0 0', fontSize: '12px' }}>
                  {photo.uploading ? 'Загрузка...' : 'Загружено'}
                </p>
                {photo.file && (
                  <p style={{ margin: '2px 0', fontSize: '10px', color: '#666' }}>
                    Размер: {(photo.file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
        <h4>Отладочная информация:</h4>
        <pre style={{ fontSize: '12px', overflow: 'auto' }}>
          {JSON.stringify({
            environment,
            photosCount: photos.length,
            telegramAvailable: !!window?.Telegram?.WebApp,
            userAgent: navigator.userAgent.substring(0, 100) + '...',
            photos: photos.map(p => ({
              url: p.url.substring(0, 50) + '...',
              uploading: p.uploading,
              size: p.file ? `${(p.file.size / 1024 / 1024).toFixed(2)} MB` : 'N/A'
            }))
          }, null, 2)}
        </pre>
      </div>
    </div>
  );
} 
import React, { useState } from 'react';
import PhotoUploader from './PhotoUploader';

/**
 * Test component for mobile photo upload in Telegram MiniApp
 */
export default function MobileUploadTest() {
  const [photos, setPhotos] = useState([]);
  const [debugInfo, setDebugInfo] = useState({});

  React.useEffect(() => {
    // Collect debug information
    const info = {
      userAgent: navigator.userAgent,
      isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
      hasTelegram: !!window?.Telegram?.WebApp,
      telegramInfo: window?.Telegram?.WebApp ? {
        platform: window.Telegram.WebApp.platform,
        version: window.Telegram.WebApp.version,
        initData: !!window.Telegram.WebApp.initData,
        themeParams: !!window.Telegram.WebApp.themeParams
      } : null,
      screenSize: {
        width: window.innerWidth,
        height: window.innerHeight
      },
      timestamp: new Date().toISOString()
    };
    
    setDebugInfo(info);
    console.log('Mobile Upload Test Debug Info:', info);
  }, []);

  const handlePhotosChange = (newPhotos) => {
    console.log('Photos changed:', newPhotos);
    setPhotos(newPhotos);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>Тест загрузки фотографий на мобильном</h2>
      
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
        <h3>Информация об устройстве:</h3>
        <ul>
          <li><strong>Мобильное устройство:</strong> {debugInfo.isMobile ? 'Да' : 'Нет'}</li>
          <li><strong>Telegram WebApp:</strong> {debugInfo.hasTelegram ? 'Да' : 'Нет'}</li>
          {debugInfo.telegramInfo && (
            <>
              <li><strong>Платформа:</strong> {debugInfo.telegramInfo.platform}</li>
              <li><strong>Версия:</strong> {debugInfo.telegramInfo.version}</li>
            </>
          )}
          <li><strong>Размер экрана:</strong> {debugInfo.screenSize?.width} x {debugInfo.screenSize?.height}</li>
        </ul>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>Инструкции:</h3>
        <ol>
          <li>Нажмите на "+" для выбора фотографий</li>
          <li>Выберите фотографии из галереи</li>
          <li>Дождитесь загрузки</li>
          <li>Проверьте превью</li>
        </ol>
      </div>

      <PhotoUploader photos={photos} onChange={handlePhotosChange} />

      {photos.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3>Загруженные фотографии ({photos.length}/5):</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {photos.map((photo, index) => (
              <div key={index} style={{ 
                border: '1px solid #ccc', 
                padding: '10px', 
                borderRadius: '8px',
                maxWidth: '150px'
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
                    {(photo.file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f0f8ff', borderRadius: '8px' }}>
        <h4>Отладочная информация:</h4>
        <pre style={{ fontSize: '10px', overflow: 'auto', maxHeight: '200px' }}>
          {JSON.stringify(debugInfo, null, 2)}
        </pre>
      </div>
    </div>
  );
} 
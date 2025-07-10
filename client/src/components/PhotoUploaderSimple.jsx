import React, { useState } from 'react';
import imageCompression from 'browser-image-compression';
import './PhotoUploader.css';
import { API } from '../api';

/**
 * Mobile-friendly photo uploader (up to 5 images).
 * Works in MiniApp web-views and regular browsers.
 * Gallery only - no camera access.
 */
export default function PhotoUploaderSimple({ photos = [], onChange }) {
  const MAX_UPLOAD_MB = 6;
  const [uploading, setUploading] = useState(false);

  // Detect if we're in Telegram MiniApp on mobile
  const isMobileTg = () => {
    const tg = window?.Telegram?.WebApp;
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const result = tg && isMobile;
    
    // Debug info
    console.log('Mobile Telegram detection:', {
      hasTelegram: !!tg,
      isMobile: isMobile,
      userAgent: navigator.userAgent,
      result: result
    });
    
    return result;
  };

  const handleChoose = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    
    const remain = 5 - photos.length;
    const selected = files.slice(0, remain);
    
    setUploading(true);
    
    try {
      for (const file of selected) {
        let processed = file;
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
          alert('Пожалуйста, выберите изображение');
          continue;
        }
        
        // Compress if too large
        if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
          try {
            processed = await imageCompression(file, {
              maxSizeMB: MAX_UPLOAD_MB,
              maxWidthOrHeight: 1600,
              useWebWorker: true,
            });
          } catch (err) {
            console.error('compression error', err);
            alert('Ошибка сжатия изображения. Попробуйте другое фото.');
            continue;
          }
        }

        const localUrl = URL.createObjectURL(processed);
        
        // Add local preview first
        onChange(curr => [...curr, { 
          file: processed, 
          url: localUrl, 
          uploading: true 
        }]);

        // Upload to server
        try {
          const fd = new FormData();
          fd.append('file', processed);
          
          const res = await fetch(`${API}/api/upload`, { 
            method: 'POST', 
            body: fd,
            headers: {
              'Accept': 'application/json',
            }
          });
          
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}: ${res.statusText}`);
          }
          
          const j = await res.json();
          if (j.url) {
            onChange(curr => {
              let replaced = false;
              const updated = curr.map(p => {
                if (p.url === localUrl) {
                  replaced = true;
                  return { ...p, url: j.url, uploading: false };
                }
                return p;
              });
              if (replaced) URL.revokeObjectURL(localUrl);
              return updated;
            });
          } else {
            throw new Error('No URL in response');
          }
        } catch (err) {
          console.error('Upload error:', err);
          // Remove failed upload from preview
          onChange(curr => {
            const filtered = curr.filter(p => p.url !== localUrl);
            URL.revokeObjectURL(localUrl);
            return filtered;
          });
          alert('Ошибка загрузки изображения. Попробуйте ещё раз.');
        }
      }
    } catch (err) {
      console.error('General error:', err);
      alert('Произошла ошибка при обработке изображений');
    } finally {
      setUploading(false);
    }
    
    e.target.value = '';
  };

  const handleMobileUpload = () => {
    try {
      // For mobile Telegram MiniApp, create a more compatible file input
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.multiple = true;
      
      // Important: Don't use capture attribute on mobile Telegram
      // This can cause issues with file selection
      
      input.onchange = handleChoose;
      
      // Trigger file selection
      input.click();
      
      console.log('Mobile upload triggered');
    } catch (error) {
      console.error('Mobile upload error:', error);
      alert('Ошибка при выборе файлов. Попробуйте ещё раз.');
    }
  };

  const remove = (idx) => {
    const item = photos[idx];
    if (item?.url?.startsWith('blob:')) URL.revokeObjectURL(item.url);
    onChange(photos.filter((_, i) => i !== idx));
  };

  return (
    <div className="photo-uploader">
      {photos.map((p, i) => (
        <div className="photo-thumb" key={i}>
          <img src={p.url} alt="preview" />
          {p.uploading && (
            <div className="upload-overlay">
              <div className="upload-spinner"></div>
            </div>
          )}
          <button 
            type="button" 
            className="remove-btn" 
            onClick={() => remove(i)}
            disabled={p.uploading}
          >
            ×
          </button>
        </div>
      ))}

      {photos.length < 5 && (
        <label className={`add-photo ${uploading ? 'uploading' : ''}`}>
          <span className="plus">+</span>
          <span className="txt">
            {uploading ? 'Загрузка...' : 'Выберите фото из галереи'}
          </span>
          {isMobileTg() ? (
            // Special handling for mobile Telegram MiniApp
            <button
              type="button"
              onClick={handleMobileUpload}
              disabled={uploading}
              style={{
                position: 'absolute',
                inset: 0,
                opacity: 0,
                width: '100%',
                height: '100%',
                cursor: uploading ? 'not-allowed' : 'pointer',
                border: 'none',
                background: 'transparent',
              }}
            />
          ) : (
            // Regular file input for desktop and other browsers
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleChoose}
              disabled={uploading}
              style={{
                position: 'absolute',
                inset: 0,
                opacity: 0,
                width: '100%',
                height: '100%',
                cursor: uploading ? 'not-allowed' : 'pointer',
              }}
            />
          )}
        </label>
      )}
    </div>
  );
}

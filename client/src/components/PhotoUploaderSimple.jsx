import React, { useEffect, useState } from 'react';
import imageCompression from 'browser-image-compression';
import './PhotoUploader.css';
import { API } from '../api';


/**
 * Mobile-friendly photo uploader (up to 5 images).
 * Works in MiniApp web-views because the clickable element IS the <input> itself (wrapped by label).
 */
export default function PhotoUploaderSimple({ photos = [], onChange }) {
  const MAX_UPLOAD_MB = 6;
  const isTg = !!window?.Telegram?.WebApp;
  const [apiSupported, setApiSupported] = useState(true);

  // Debug info on component mount
  useEffect(() => {
    console.log('PhotoUploader mounted:', {
      isTg,
      telegramWebApp: !!window?.Telegram?.WebApp,
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      vendor: navigator.vendor,
      fileApiSupported: !!window.File && !!window.FileReader && !!window.FileList,
      blobApiSupported: !!window.Blob && !!window.URL && !!window.URL.createObjectURL
    });

    // Check if required APIs are supported
    const hasFileAPI = !!window.File && !!window.FileReader && !!window.FileList;
    const hasBlobAPI = !!window.Blob && !!window.URL && !!window.URL.createObjectURL;
    
    if (!hasFileAPI || !hasBlobAPI) {
      console.error('Required APIs not supported:', { hasFileAPI, hasBlobAPI });
      setApiSupported(false);
    }
  }, []);

  const handleChoose = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    
    console.log('Selected files:', files.length, 'files');
    console.log('Is Telegram MiniApp:', isTg);
    console.log('Files details:', files.map(f => ({
      name: f.name,
      size: f.size,
      type: f.type,
      lastModified: f.lastModified
    })));
    
    const remain = 5 - photos.length;
    const selected = files.slice(0, remain);
    
    for (const file of selected) {
      console.log('Processing file:', file.name, file.size, file.type);
      
      let processed = file;
      if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
        try {
          processed = await imageCompression(file, {
            maxSizeMB: MAX_UPLOAD_MB,
            maxWidthOrHeight: 1600,
            useWebWorker: false, // Disable web worker for better compatibility
          });
          console.log('File compressed:', processed.size);
        } catch (err) {
          console.error('compression error', err);
        }
      }

      // Create local preview URL with error handling
      let localUrl;
      try {
        localUrl = URL.createObjectURL(processed);
        console.log('Created local URL:', localUrl);
      } catch (err) {
        console.error('Error creating object URL:', err);
        // Fallback: try to read as data URL
        try {
          const reader = new FileReader();
          reader.onload = (e) => {
            const dataUrl = e.target.result;
            console.log('Created data URL fallback');
            onChange(curr => [...curr, { file: processed, url: dataUrl }]);
          };
          reader.onerror = (e) => {
            console.error('FileReader error:', e);
          };
          reader.readAsDataURL(processed);
        } catch (readErr) {
          console.error('Error reading file as data URL:', readErr);
          continue; // Skip this file
        }
      }

      // Add local preview first if we have a localUrl
      if (localUrl) {
        onChange(curr => [...curr, { file: processed, url: localUrl }]);
      }

      // Upload to server
      (async () => {
        const fd = new FormData();
        fd.append('file', processed);
        
        try {
          console.log('Uploading to:', `${API}/api/upload`);
          
          // Add additional headers for Telegram MiniApps
          const headers = {
            'Accept': 'application/json',
          };
          
          // Add Telegram-specific headers if available
          if (isTg && window.Telegram?.WebApp?.initData) {
            headers['X-Telegram-Init-Data'] = window.Telegram.WebApp.initData;
          }
          
          // Create AbortController for timeout
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
          
          const res = await fetch(`${API}/api/upload`, { 
            method: 'POST', 
            body: fd,
            headers,
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          console.log('Upload response status:', res.status, res.statusText);
          
          if (!res.ok) {
            const errorText = await res.text();
            console.error('Upload error response:', errorText);
            throw new Error(`HTTP ${res.status}: ${res.statusText} - ${errorText}`);
          }
          
          const j = await res.json();
          console.log('Upload response:', j);
          
          if (j.url) {
            onChange(curr => {
              let replaced = false;
              const updated = curr.map(p => {
                if (p.url === localUrl || p.file === processed) {
                  replaced = true;
                  return { ...p, url: j.url };
                }
                return p;
              });
              if (replaced && localUrl) URL.revokeObjectURL(localUrl);
              return updated;
            });
          }
        } catch (err) {
          console.error('Upload error:', err);
          if (err.name === 'AbortError') {
            console.error('Upload timeout');
          }
          // Keep local preview even if upload fails
        }
      })();
    }
    e.target.value = '';
  };

  const remove = (idx) => {
    const item = photos[idx];
    if (item?.url?.startsWith('blob:')) URL.revokeObjectURL(item.url);
    onChange(photos.filter((_, i) => i !== idx));
  };

  if (!apiSupported) {
    return (
      <div className="photo-uploader">
        <div style={{ color: 'red', padding: '20px', textAlign: 'center' }}>
          Ваш браузер не поддерживает загрузку файлов. Пожалуйста, обновите браузер или используйте другое устройство.
        </div>
      </div>
    );
  }

  return (
    <div className="photo-uploader">
      {photos.map((p, i) => (
        <div className="photo-thumb" key={i}>
          <img 
            src={p.url} 
            alt="preview" 
            onError={(e) => {
              console.error('Image load error:', p.url);
              e.target.style.display = 'none';
            }}
            onLoad={() => {
              console.log('Image loaded successfully:', p.url);
            }}
          />
          <button type="button" className="remove-btn" onClick={() => remove(i)}>×</button>
        </div>
      ))}

      {photos.length < 5 && (
        <label className="add-photo">
          <span className="plus">+</span>
          <span className="txt">Добавьте фотографии</span>
          <input
            type="file"
            accept="image/*"
            multiple
            capture={isTg ? undefined : 'environment'}
            onChange={handleChoose}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 0,
              width: '100%',
              height: '100%',
            }}
          />
        </label>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import imageCompression from 'browser-image-compression';
import './PhotoUploader.css';
import { API } from '../api';

/**
 * Simplified photo uploader specifically for Android Telegram MiniApps
 * Uses a more direct approach without complex event handling
 */
export default function PhotoUploaderAndroid({ photos = [], onChange }) {
  const MAX_UPLOAD_MB = 6;
  const isTg = !!window?.Telegram?.WebApp;
  const [isProcessing, setIsProcessing] = useState(false);

  // Debug info on mount
  React.useEffect(() => {
    console.log('PhotoUploaderAndroid mounted:', {
      isTg,
      telegramWebApp: !!window?.Telegram?.WebApp,
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      vendor: navigator.vendor,
      fileApiSupported: !!window.File && !!window.FileReader && !!window.FileList,
      blobApiSupported: !!window.Blob && !!window.URL && !!window.URL.createObjectURL,
    });
  }, []);

  const handleFileSelect = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isProcessing) {
      console.log('Already processing files');
      return;
    }
    
    console.log('Android file select triggered');
    
    // Create a simple file input
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    
    // Set up the change handler
    input.onchange = async (changeEvent) => {
      const files = Array.from(changeEvent.target.files || []);
      if (!files.length) {
        console.log('No files selected');
        return;
      }
      
      setIsProcessing(true);
      console.log('Processing', files.length, 'files');
      
      const remain = 5 - photos.length;
      const selected = files.slice(0, remain);
      
      for (const file of selected) {
        try {
          console.log('Processing file:', file.name, file.size, file.type);
          
          // Compress if needed
          let processed = file;
          if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
            try {
              processed = await imageCompression(file, {
                maxSizeMB: MAX_UPLOAD_MB,
                maxWidthOrHeight: 1600,
                useWebWorker: false,
              });
              console.log('File compressed:', processed.size);
            } catch (err) {
              console.error('Compression error:', err);
            }
          }
          
          // Create preview URL
          let localUrl;
          try {
            localUrl = URL.createObjectURL(processed);
            console.log('Created local URL:', localUrl);
            
            // Add to photos immediately
            onChange(curr => [...curr, { file: processed, url: localUrl }]);
          } catch (err) {
            console.error('Error creating object URL:', err);
            
            // Fallback to data URL
            const reader = new FileReader();
            reader.onload = (e) => {
              const dataUrl = e.target.result;
              console.log('Using data URL fallback');
              onChange(curr => [...curr, { file: processed, url: dataUrl }]);
            };
            reader.readAsDataURL(processed);
            continue;
          }
          
          // Upload to server
          const fd = new FormData();
          fd.append('file', processed);
          
          try {
            console.log('Uploading to server...');
            
            const headers = {
              'Accept': 'application/json',
            };
            
            if (isTg && window.Telegram?.WebApp?.initData) {
              headers['X-Telegram-Init-Data'] = window.Telegram.WebApp.initData;
            }
            
            const res = await fetch(`${API}/api/upload`, {
              method: 'POST',
              body: fd,
              headers,
            });
            
            if (!res.ok) {
              throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }
            
            const j = await res.json();
            console.log('Upload successful:', j.url);
            
            // Replace local URL with server URL
            if (j.url) {
              onChange(curr => {
                const updated = curr.map(p => {
                  if (p.url === localUrl || p.file === processed) {
                    return { ...p, url: j.url };
                  }
                  return p;
                });
                if (localUrl) URL.revokeObjectURL(localUrl);
                return updated;
              });
            }
          } catch (err) {
            console.error('Upload error:', err);
            // Keep local preview if upload fails
          }
          
                   } catch (err) {
             console.error('Error processing file:', err);
             
             // Show error to user in Telegram MiniApp
             if (isTg && window.Telegram?.WebApp?.showAlert) {
               try {
                 window.Telegram.WebApp.showAlert('Ошибка при обработке файла. Попробуйте выбрать другой файл.');
               } catch (e) {
                 console.log('Could not show alert:', e);
               }
             }
           }
      }
      
      setIsProcessing(false);
      
      // Clear input
      if (changeEvent.target) {
        changeEvent.target.value = '';
      }
    };
    
    // Trigger file selection
    input.click();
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

      {photos.length < 5 && (
        <div 
          className="add-photo"
          onClick={handleFileSelect}
          style={{
            pointerEvents: isProcessing ? 'none' : 'auto',
            opacity: isProcessing ? 0.6 : 1,
            cursor: 'pointer'
          }}
        >
          <span className="plus">+</span>
          <span className="txt">
            {isProcessing ? 'Обработка...' : 'Добавьте фотографии'}
          </span>
        </div>
      )}
    </div>
  );
} 
import React, { useState, useRef, useEffect } from 'react';
import imageCompression from 'browser-image-compression';
import './PhotoUploader.css';
import { API } from '../api';

/**
 * Universal photo uploader that works on all devices including mobile Telegram MiniApp
 */
export default function PhotoUploaderSimple({ photos = [], onChange }) {
  const MAX_UPLOAD_MB = 6;
  const [uploading, setUploading] = useState(false);
  const [debugInfo, setDebugInfo] = useState([]);
  const fileInputRef = useRef(null);

  // Add debug info
  const addDebug = (message) => {
    setDebugInfo(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
    console.log(message);
  };

  // Add debug info on component mount
  useEffect(() => {
    addDebug(`Component mounted - User Agent: ${navigator.userAgent}`);
    addDebug(`Is mobile: ${/Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)}`);
    addDebug(`Is Telegram WebApp: ${window.Telegram && window.Telegram.WebApp ? 'Yes' : 'No'}`);
    if (window.Telegram && window.Telegram.WebApp) {
      addDebug(`Telegram WebApp version: ${window.Telegram.WebApp.version}`);
      addDebug(`Telegram WebApp platform: ${window.Telegram.WebApp.platform}`);
      
      // Listen for Telegram WebApp events
      window.Telegram.WebApp.onEvent('fileSelected', (files) => {
        addDebug(`Telegram files selected: ${files.length} files`);
        handleTelegramFiles(files);
      });
    }
  }, []);

  const handleTelegramFiles = async (files) => {
    addDebug(`Processing ${files.length} Telegram files`);
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      addDebug(`Processing file ${i + 1}: ${file.name} (${file.size} bytes)`);
      
      try {
        // Convert Telegram file to standard File object if needed
        const standardFile = file instanceof File ? file : new File([file], file.name, { type: file.type });
        
        // Process the file
        await processFile(standardFile);
      } catch (error) {
        addDebug(`Error processing Telegram file ${i + 1}: ${error.message}`);
      }
    }
  };

  const handleFileSelect = async (e) => {
    addDebug('File selection started');
    
    const files = Array.from(e.target.files || []);
    if (!files.length) {
      addDebug('No files selected');
      return;
    }

    addDebug(`Selected ${files.length} files`);
    const remain = 5 - photos.length;
    const selected = files.slice(0, remain);
    
    setUploading(true);
    
    try {
      for (const file of selected) {
        addDebug(`Processing file: ${file.name} (${file.size} bytes)`);
        
        let processed = file;
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
          addDebug(`Invalid file type: ${file.type}`);
          alert('Пожалуйста, выберите изображение');
          continue;
        }
        
        // Compress if too large
        if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
          addDebug('File too large, compressing...');
          try {
            processed = await imageCompression(file, {
              maxSizeMB: MAX_UPLOAD_MB,
              maxWidthOrHeight: 1600,
              useWebWorker: false, // Disable web worker for better compatibility
            });
            addDebug(`Compression completed: ${processed.size} bytes`);
          } catch (err) {
            addDebug(`Compression error: ${err.message}`);
            alert('Ошибка сжатия изображения. Попробуйте другое фото.');
            continue;
          }
        }

        const localUrl = URL.createObjectURL(processed);
        addDebug(`Created local URL: ${localUrl}`);
        
        // Add local preview first
        onChange(curr => [...curr, { 
          file: processed, 
          url: localUrl, 
          uploading: true 
        }]);

        // Upload to server
        try {
          addDebug('Starting server upload...');
          
          const fd = new FormData();
          fd.append('file', processed);
          
          // Use absolute URL and add all necessary headers
          const uploadUrl = `${API}/api/upload`;
          addDebug(`Upload URL: ${uploadUrl}`);
          
          const res = await fetch(uploadUrl, { 
            method: 'POST', 
            body: fd,
            // Remove headers that might cause issues on mobile
          });
          
          addDebug(`Upload response: ${res.status} ${res.statusText}`);
          
          if (!res.ok) {
            const errorText = await res.text();
            addDebug(`Upload failed: ${errorText}`);
            throw new Error(`HTTP ${res.status}: ${res.statusText}`);
          }
          
          const j = await res.json();
          addDebug(`Upload response data: ${JSON.stringify(j)}`);
          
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
            addDebug('Upload completed successfully');
          } else {
            throw new Error('No URL in response');
          }
        } catch (err) {
          addDebug(`Upload error: ${err.message}`);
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
      addDebug(`General error: ${err.message}`);
      alert('Произошла ошибка при обработке изображений');
    } finally {
      setUploading(false);
    }
    
    // Clear input
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleClick = () => {
    addDebug('Upload button clicked');
    
    // Check if Telegram WebApp is available and try to use it
    if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.showPopup) {
      addDebug('Telegram WebApp detected, trying native file picker');
      
      // Try Telegram's native file picker first
      try {
        window.Telegram.WebApp.showPopup({
          title: 'Выберите фото',
          message: 'Выберите фотографии для загрузки',
          buttons: [
            {id: 'select_photos', type: 'select_photos', text: 'Выбрать фото'},
            {id: 'cancel', type: 'cancel', text: 'Отмена'}
          ]
        }, (buttonId) => {
          if (buttonId === 'select_photos') {
            addDebug('Telegram file picker triggered');
            // Telegram will handle file selection
            return;
          }
        });
        
        // If Telegram method fails, fall back to standard input
        setTimeout(() => {
          addDebug('Falling back to standard file input');
          createStandardFileInput();
        }, 2000);
        
      } catch (telegramError) {
        addDebug(`Telegram file picker failed: ${telegramError.message}`);
        createStandardFileInput();
      }
    } else {
      // Use standard file input
      createStandardFileInput();
    }
  };

  const createStandardFileInput = () => {
    // Simple approach that works better on mobile
    try {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.multiple = true;
      
      // Don't hide the input on mobile - let it be visible
      if (!/Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
        input.style.position = 'absolute';
        input.style.left = '-9999px';
        input.style.top = '-9999px';
      }
      
      input.onchange = handleFileSelect;
      
      // Add to DOM
      document.body.appendChild(input);
      
      // Trigger click
      input.click();
      addDebug('File input created and clicked');
      
      // Remove from DOM after delay
      setTimeout(() => {
        if (document.body.contains(input)) {
          document.body.removeChild(input);
        }
      }, 2000);
      
    } catch (error) {
      addDebug(`Error creating file input: ${error.message}`);
      alert('Не удалось открыть выбор файлов. Попробуйте обновить страницу.');
    }
  };

  const remove = (idx) => {
    const item = photos[idx];
    if (item?.url?.startsWith('blob:')) URL.revokeObjectURL(item.url);
    onChange(photos.filter((_, i) => i !== idx));
    addDebug(`Removed photo ${idx}`);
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
          <button
            type="button"
            onClick={handleClick}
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
        </label>
      )}

      {/* Debug panel */}
      {debugInfo.length > 0 && (
        <div className="debug-panel">
          <h4>Отладочная информация:</h4>
          <div className="debug-logs">
            {debugLogs.map((log, index) => (
              <div key={index} className="debug-log">{log}</div>
            ))}
          </div>
          <div style={{marginTop: '10px', display: 'flex', gap: '10px'}}>
            <button 
              onClick={() => {
                addDebug('Test file dialog button clicked');
                createStandardFileInput();
              }}
              style={{padding: '5px 10px', fontSize: '12px'}}
            >
              Тест файлового диалога
            </button>
            <button 
              onClick={() => setDebugLogs([])}
              style={{padding: '5px 10px', fontSize: '12px'}}
            >
              Очистить логи
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

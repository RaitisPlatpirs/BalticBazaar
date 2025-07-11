import React, { useState, useRef } from 'react';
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
    
    // Create a new file input for each click to avoid caching issues
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    
    // Important: Don't use any capture attributes on mobile
    // This can cause issues with file selection in Telegram MiniApp
    
    input.onchange = handleFileSelect;
    
    // Trigger file selection
    input.click();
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
        <div style={{ 
          marginTop: '20px', 
          padding: '10px', 
          backgroundColor: '#f5f5f5', 
          borderRadius: '8px',
          fontSize: '12px',
          maxHeight: '200px',
          overflow: 'auto'
        }}>
          <h4>Отладочная информация:</h4>
          {debugInfo.map((info, index) => (
            <div key={index} style={{ marginBottom: '5px' }}>
              {info}
            </div>
          ))}
          <button 
            onClick={() => setDebugInfo([])}
            style={{ marginTop: '10px', padding: '5px 10px', fontSize: '10px' }}
          >
            Очистить логи
          </button>
        </div>
      )}
    </div>
  );
}

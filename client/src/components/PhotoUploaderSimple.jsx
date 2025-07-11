import React, { useEffect, useState } from 'react';
import imageCompression from 'browser-image-compression';
import './PhotoUploader.css';
import { API } from '../api';
import PhotoUploaderAndroid from './PhotoUploaderAndroid';
import PhotoUploaderAndroidV2 from './PhotoUploaderAndroidV2';
import PhotoUploaderTest from './PhotoUploaderTest';


/**
 * Mobile-friendly photo uploader (up to 5 images).
 * Works in MiniApp web-views because the clickable element IS the <input> itself (wrapped by label).
 */
export default function PhotoUploaderSimple({ photos = [], onChange }) {
  const MAX_UPLOAD_MB = 6;
  const isTg = !!window?.Telegram?.WebApp;
  const [apiSupported, setApiSupported] = useState(true);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [showPermissionRequest, setShowPermissionRequest] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Check if running on Android
  const isAndroid = () => {
    return /Android/i.test(navigator.userAgent);
  };

  // Check if running on Android Telegram MiniApp
  const isAndroidTg = () => {
    return isTg && isAndroid();
  };

  // Debug info on component mount
  useEffect(() => {
    console.log('PhotoUploader mounted:', {
      isTg,
      telegramWebApp: !!window?.Telegram?.WebApp,
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      vendor: navigator.vendor,
      fileApiSupported: !!window.File && !!window.FileReader && !!window.FileList,
      blobApiSupported: !!window.Blob && !!window.URL && !!window.URL.createObjectURL,
      isAndroid: isAndroid(),
      isAndroidTg: isAndroidTg()
    });

    // Check if required APIs are supported
    const hasFileAPI = !!window.File && !!window.FileReader && !!window.FileList;
    const hasBlobAPI = !!window.Blob && !!window.URL && !!window.URL.createObjectURL;
    
    if (!hasFileAPI || !hasBlobAPI) {
      console.error('Required APIs not supported:', { hasFileAPI, hasBlobAPI });
      setApiSupported(false);
    }

    // Request permissions for Telegram MiniApps
    if (isTg && window.Telegram?.WebApp) {
      requestTelegramPermissions();
    }
  }, []);

  const requestTelegramPermissions = async () => {
    try {
      console.log('Requesting Telegram permissions...');
      
      // For Telegram MiniApps, we can use their specific API
      if (isTg && window.Telegram?.WebApp) {
        // Try to expand the MiniApp to full height (this can help with permissions)
        try {
          window.Telegram.WebApp.expand();
          console.log('Telegram WebApp expanded');
        } catch (e) {
          console.log('Could not expand WebApp:', e);
        }
        
        // Request camera and microphone permissions (this can help with file access)
        if (navigator.permissions) {
          const cameraPermission = await navigator.permissions.query({ name: 'camera' });
          const microphonePermission = await navigator.permissions.query({ name: 'microphone' });
          
          console.log('Camera permission:', cameraPermission.state);
          console.log('Microphone permission:', microphonePermission.state);
          
          if (cameraPermission.state === 'granted' || microphonePermission.state === 'granted') {
            setPermissionsGranted(true);
          } else {
            setShowPermissionRequest(true);
          }
        } else {
          // Fallback for browsers without permissions API
          setPermissionsGranted(true);
        }
      } else {
        setPermissionsGranted(true);
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
      setPermissionsGranted(true); // Continue anyway
    }
  };

  const handlePermissionGrant = () => {
    setShowPermissionRequest(false);
    setPermissionsGranted(true);
  };

  const handleAndroidFileSelect = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('Android file select triggered');
    
    // Create a new file input specifically for Android
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.capture = false; // Explicitly disable capture
    
    // Force file picker mode
    input.setAttribute('data-telegram-file-picker', 'true');
    input.setAttribute('data-accept', 'image/*');
    input.setAttribute('data-multiple', 'true');
    
    // Add Android-specific attributes
    input.setAttribute('data-android', 'true');
    
    input.onchange = handleChoose;
    
    // Use setTimeout to ensure the click event is processed
    setTimeout(() => {
      input.click();
    }, 100);
  };

  const handleChoose = async (e) => {
    if (isProcessing) {
      console.log('Already processing files, skipping...');
      return;
    }
    
    const files = Array.from(e.target.files || []);
    if (!files.length) {
      console.log('No files selected');
      return;
    }
    
    setIsProcessing(true);
    
    console.log('Selected files:', files.length, 'files');
    console.log('Is Telegram MiniApp:', isTg);
    console.log('Is Android Telegram:', isAndroidTg());
    console.log('Permissions granted:', permissionsGranted);
    console.log('Platform:', navigator.platform);
    console.log('User Agent:', navigator.userAgent);
    console.log('Files details:', files.map(f => ({
      name: f.name,
      size: f.size,
      type: f.type,
      lastModified: f.lastModified
    })));
    
    // For Telegram MiniApps, try to use their file API if available
    if (isTg && window.Telegram?.WebApp?.showPopup) {
      try {
        // Show a popup to inform user about file selection
        window.Telegram.WebApp.showPopup({
          title: 'Загрузка файлов',
          message: `Выбрано файлов: ${files.length}`,
          buttons: [{ type: 'ok' }]
        });
      } catch (e) {
        console.log('Could not show popup:', e);
      }
    }
    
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
        // Check if file is actually readable
        if (!file || file.size === 0) {
          console.error('Invalid file:', file);
          continue;
        }
        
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
          
          // Show error to user in Telegram MiniApp
          if (isTg && window.Telegram?.WebApp?.showAlert) {
            try {
              window.Telegram.WebApp.showAlert('Ошибка при чтении файла. Попробуйте выбрать другой файл.');
            } catch (e) {
              console.log('Could not show alert:', e);
            }
          }
          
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
    
    // Clear the input value
    if (e.target) {
      e.target.value = '';
    }
    
    setIsProcessing(false);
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

  if (showPermissionRequest) {
    return (
      <div className="photo-uploader">
        <div style={{ 
          padding: '20px', 
          textAlign: 'center',
          border: '2px dashed #bbb',
          borderRadius: '8px',
          backgroundColor: '#f9f9f9'
        }}>
          <h4>Разрешение на доступ к файлам</h4>
          <p>Для загрузки фотографий необходимо разрешить доступ к файловой системе.</p>
          <button 
            onClick={handlePermissionGrant}
            style={{
              background: '#007bff',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '5px',
              cursor: 'pointer',
              marginTop: '10px'
            }}
          >
            Разрешить доступ
          </button>
        </div>
      </div>
    );
  }

  // Use Android-specific component for Android Telegram MiniApps
  if (isAndroidTg()) {
    // Uncomment the line below to use test component for debugging
    // return <PhotoUploaderTest photos={photos} onChange={onChange} />;
    return <PhotoUploaderAndroidV2 photos={photos} onChange={onChange} />;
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
        <label 
          className="add-photo"
          style={{
            pointerEvents: isProcessing ? 'none' : 'auto',
            opacity: isProcessing ? 0.6 : 1
          }}
        >
          <span className="plus">+</span>
          <span className="txt">
            {isProcessing ? 'Обработка...' : 'Добавьте фотографии'}
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            capture={isTg ? undefined : 'environment'}
            onChange={handleChoose}
            disabled={isProcessing}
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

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
    
    console.log('=== ANDROID FILE SELECT START ===');
    console.log('Event:', e);
    console.log('Current photos count:', photos.length);
    
    // Create a simple file input
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    
    // Add Android-specific attributes
    input.setAttribute('data-android', 'true');
    input.setAttribute('data-telegram', isTg ? 'true' : 'false');
    
    console.log('Created input element:', input);
    
    // Set up the change handler
    input.onchange = async (changeEvent) => {
      console.log('=== FILE INPUT CHANGE EVENT ===');
      console.log('Change event:', changeEvent);
      console.log('Target:', changeEvent.target);
      console.log('Files property:', changeEvent.target.files);
      
      const files = Array.from(changeEvent.target.files || []);
      console.log('Files array length:', files.length);
      
      if (!files.length) {
        console.log('No files selected');
        return;
      }
      
      // Log each file details
      files.forEach((file, index) => {
        console.log(`File ${index + 1}:`, {
          name: file.name,
          size: file.size,
          type: file.type,
          lastModified: file.lastModified,
          constructor: file.constructor.name
        });
      });
      
      setIsProcessing(true);
      console.log('Processing', files.length, 'files');
      
      const remain = 5 - photos.length;
      const selected = files.slice(0, remain);
      console.log('Selected files for processing:', selected.length);
      
      for (const file of selected) {
        try {
          console.log('=== PROCESSING FILE ===');
          console.log('File:', file.name, file.size, file.type);
          
          // Test if file is readable
          try {
            const testReader = new FileReader();
            testReader.onload = (e) => {
              console.log('File is readable, size:', e.target.result.length);
            };
            testReader.onerror = (e) => {
              console.error('File is not readable:', e);
            };
            testReader.readAsArrayBuffer(file);
          } catch (readErr) {
            console.error('Error testing file readability:', readErr);
          }
          
          // Compress if needed
          let processed = file;
          if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
            try {
              console.log('Compressing file...');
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
            console.log('Creating object URL...');
            localUrl = URL.createObjectURL(processed);
            console.log('Created local URL:', localUrl);
            
            // Test if URL works
            const testImg = new Image();
            testImg.onload = () => {
              console.log('Image loaded successfully from object URL');
            };
            testImg.onerror = () => {
              console.error('Failed to load image from object URL');
            };
            testImg.src = localUrl;
            
            // Add to photos immediately
            console.log('Adding to photos array...');
            onChange(curr => {
              console.log('Current photos before:', curr.length);
              const newPhotos = [...curr, { file: processed, url: localUrl }];
              console.log('New photos array:', newPhotos.length);
              return newPhotos;
            });
            
          } catch (err) {
            console.error('Error creating object URL:', err);
            
            // Fallback to data URL
            console.log('Trying data URL fallback...');
            const reader = new FileReader();
            reader.onload = (e) => {
              const dataUrl = e.target.result;
              console.log('Using data URL fallback, length:', dataUrl.length);
              onChange(curr => [...curr, { file: processed, url: dataUrl }]);
            };
            reader.onerror = (e) => {
              console.error('FileReader error:', e);
            };
            reader.readAsDataURL(processed);
            continue;
          }
          
          // Upload to server
          console.log('Starting upload to server...');
          const fd = new FormData();
          fd.append('file', processed);
          
          try {
            console.log('Uploading to:', `${API}/api/upload`);
            
            const headers = {
              'Accept': 'application/json',
            };
            
            if (isTg && window.Telegram?.WebApp?.initData) {
              headers['X-Telegram-Init-Data'] = window.Telegram.WebApp.initData;
            }
            
            console.log('Upload headers:', headers);
            
            const res = await fetch(`${API}/api/upload`, {
              method: 'POST',
              body: fd,
              headers,
            });
            
            console.log('Upload response status:', res.status, res.statusText);
            
            if (!res.ok) {
              const errorText = await res.text();
              console.error('Upload error response:', errorText);
              throw new Error(`HTTP ${res.status}: ${res.statusText} - ${errorText}`);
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
      
      console.log('=== PROCESSING COMPLETE ===');
      setIsProcessing(false);
      
      // Clear input
      if (changeEvent.target) {
        changeEvent.target.value = '';
      }
    };
    
    // Add error handler
    input.onerror = (errorEvent) => {
      console.error('File input error:', errorEvent);
    };
    
    // Trigger file selection
    console.log('Triggering file input click...');
    input.click();
    console.log('=== ANDROID FILE SELECT END ===');
  };

  const remove = (idx) => {
    console.log('Removing photo at index:', idx);
    const item = photos[idx];
    if (item?.url?.startsWith('blob:')) URL.revokeObjectURL(item.url);
    onChange(photos.filter((_, i) => i !== idx));
  };

  return (
    <div className="photo-uploader">
      <div style={{ 
        padding: '10px', 
        backgroundColor: '#f0f0f0', 
        borderRadius: '4px', 
        marginBottom: '10px',
        fontSize: '12px',
        fontFamily: 'monospace'
      }}>
        Android Uploader - Photos: {photos.length}/5
      </div>
      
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
import React, { useState } from 'react';
import imageCompression from 'browser-image-compression';
import './PhotoUploader.css';
import { API } from '../api';

/**
 * Alternative Android photo uploader with multiple fallback approaches
 */
export default function PhotoUploaderAndroidV2({ photos = [], onChange }) {
  const fileInputRef = React.useRef(null);
  const MAX_UPLOAD_MB = 6;
  const isTg = !!window?.Telegram?.WebApp;
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadMethod, setUploadMethod] = useState('auto');

  React.useEffect(() => {
    console.log('PhotoUploaderAndroidV2 mounted');
  }, []);

  const tryUploadMethod = async (method) => {
    console.log(`Trying upload method: ${method}`);
    setUploadMethod(method);
    
    if (isProcessing) {
      console.log('Already processing');
      return;
    }
    
    const input = fileInputRef.current;
    if (!input) {
      console.error('File input ref not ready');
      return;
    }
    // reset previous value so same file can be selected twice
    input.value = '';
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    // The input must be in the DOM for Android Chrome / Telegram WebView to register the click.
    input.style.position = 'fixed';
    input.style.opacity = 0;
    input.style.pointerEvents = 'none';
    // input already in DOM

    // Different approaches for different methods
    switch (method) {
      case 'camera':
        input.capture = 'environment';
        break;
      case 'gallery':
        input.capture = false;
        break;
      case 'auto':
      default:
        // Let the system decide
        break;
    }
    
    fileInputRef.current._handler = async (e) => {
      const files = Array.from(e.target.files || []);
      console.log(`Method ${method} selected ${files.length} files`);
      
      if (!files.length) return;
      
      setIsProcessing(true);
      
      const remain = 5 - photos.length;
      const selected = files.slice(0, remain);
      
      for (const file of selected) {
        try {
          console.log(`Processing file via ${method}:`, file.name);
          
          // Compress if needed
          let processed = file;
          if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
            try {
              processed = await imageCompression(file, {
                maxSizeMB: MAX_UPLOAD_MB,
                maxWidthOrHeight: 1600,
                useWebWorker: false,
              });
            } catch (err) {
              console.error('Compression error:', err);
            }
          }
          
          // Create preview (use DataURL for maximum compatibility in Telegram WebView)
          let localUrl;
          try {
            const reader = new FileReader();
            reader.onload = (e) => {
              localUrl = e.target.result;
              onChange(curr => [...curr, { file: processed, url: localUrl }]);
            };
            reader.onerror = (e) => {
              console.error('FileReader preview error:', e);
              // fallback to objectURL
              try {
                localUrl = URL.createObjectURL(processed);
                onChange(curr => [...curr, { file: processed, url: localUrl }]);
              } catch (urlErr) {
                console.error('Blob URL preview error:', urlErr);
              }
            };
            reader.readAsDataURL(processed);
          } catch (err) {
            console.error('Preview generation error:', err);
          }
          
          // Upload to server
          const fd = new FormData();
          fd.append('file', processed);
          
          try {
            const headers = { 'Accept': 'application/json' };
            if (isTg && window.Telegram?.WebApp?.initData) {
              headers['X-Telegram-Init-Data'] = window.Telegram.WebApp.initData;
            }
            
            const res = await fetch(`${API}/api/upload`, {
              method: 'POST',
              body: fd,
              headers,
            });
            
            if (res.ok) {
              const j = await res.json();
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
            }
          } catch (err) {
            console.error('Upload error:', err);
          }
          
        } catch (err) {
          console.error('File processing error:', err);
        }
      }
      
      setIsProcessing(false);
      if (e.target) e.target.value = '';
      // Clean up the temporary input element
      // persistent input stays in DOM
    };
    
    // Attach handler then trigger picker
    fileInputRef.current.onchange = fileInputRef.current._handler;
    // Trigger file picker
    // Use setTimeout to ensure the element is fully attached before click
    input.click();
  };

  const remove = (idx) => {
    const item = photos[idx];
    if (item?.url?.startsWith('blob:')) URL.revokeObjectURL(item.url);
    onChange(photos.filter((_, i) => i !== idx));
  };

  return (
    <div className="photo-uploader">
      {/* Hidden persistent input for Android TG */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        
      />
      <div style={{ 
        padding: '10px', 
        backgroundColor: '#e3f2fd', 
        borderRadius: '4px', 
        marginBottom: '10px',
        fontSize: '12px'
      }}>
        <div>Android V2 Uploader - Photos: {photos.length}/5</div>
        <div style={{ marginTop: '5px' }}>
          <button 
            onClick={() => tryUploadMethod('auto')}
            disabled={isProcessing}
            style={{
              background: uploadMethod === 'auto' ? '#2196f3' : '#ccc',
              color: 'white',
              border: 'none',
              padding: '4px 8px',
              marginRight: '5px',
              borderRadius: '3px',
              fontSize: '10px'
            }}
          >
            Auto
          </button>
          <button 
            onClick={() => tryUploadMethod('camera')}
            disabled={isProcessing}
            style={{
              background: uploadMethod === 'camera' ? '#2196f3' : '#ccc',
              color: 'white',
              border: 'none',
              padding: '4px 8px',
              marginRight: '5px',
              borderRadius: '3px',
              fontSize: '10px'
            }}
          >
            Camera
          </button>
          <button 
            onClick={() => tryUploadMethod('gallery')}
            disabled={isProcessing}
            style={{
              background: uploadMethod === 'gallery' ? '#2196f3' : '#ccc',
              color: 'white',
              border: 'none',
              padding: '4px 8px',
              borderRadius: '3px',
              fontSize: '10px'
            }}
          >
            Gallery
          </button>
        </div>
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
          />
          <button type="button" className="remove-btn" onClick={() => remove(i)}>×</button>
        </div>
      ))}

      {photos.length < 5 && (
        <div 
          className="add-photo"
          onClick={() => tryUploadMethod(uploadMethod)}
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
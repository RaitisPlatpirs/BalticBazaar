import React, { useState } from 'react';
import './PhotoUploader.css';

/**
 * Test component for debugging Android file upload issues
 */
export default function PhotoUploaderTest({ photos = [], onChange }) {
  const [debugInfo, setDebugInfo] = useState({});

  const testFileAPI = () => {
    const info = {
      hasFile: !!window.File,
      hasFileReader: !!window.FileReader,
      hasFileList: !!window.FileList,
      hasBlob: !!window.Blob,
      hasURL: !!window.URL,
      hasCreateObjectURL: !!window.URL?.createObjectURL,
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      vendor: navigator.vendor,
      isTg: !!window?.Telegram?.WebApp,
      tgWebApp: !!window?.Telegram?.WebApp,
    };
    
    setDebugInfo(info);
    console.log('File API test:', info);
  };

  const testFileInput = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    
    input.onchange = (e) => {
      const files = Array.from(e.target.files || []);
      console.log('File input test - selected files:', files.length);
      
      files.forEach((file, index) => {
        console.log(`File ${index + 1}:`, {
          name: file.name,
          size: file.size,
          type: file.type,
          lastModified: file.lastModified
        });
      });
      
      // Test URL.createObjectURL
      files.forEach((file, index) => {
        try {
          const url = URL.createObjectURL(file);
          console.log(`File ${index + 1} object URL:`, url);
          URL.revokeObjectURL(url);
        } catch (err) {
          console.error(`File ${index + 1} object URL error:`, err);
        }
      });
    };
    
    input.click();
  };

  const testTelegramAPI = () => {
    if (window?.Telegram?.WebApp) {
      console.log('Telegram WebApp available:', {
        initData: window.Telegram.WebApp.initData,
        initDataUnsafe: window.Telegram.WebApp.initDataUnsafe,
        version: window.Telegram.WebApp.version,
        platform: window.Telegram.WebApp.platform,
        colorScheme: window.Telegram.WebApp.colorScheme,
        themeParams: window.Telegram.WebApp.themeParams,
        isExpanded: window.Telegram.WebApp.isExpanded,
        viewportHeight: window.Telegram.WebApp.viewportHeight,
        viewportStableHeight: window.Telegram.WebApp.viewportStableHeight,
        headerColor: window.Telegram.WebApp.headerColor,
        backgroundColor: window.Telegram.WebApp.backgroundColor,
        isClosingConfirmationEnabled: window.Telegram.WebApp.isClosingConfirmationEnabled,
        backButton: window.Telegram.WebApp.backButton,
        mainButton: window.Telegram.WebApp.mainButton,
        HapticFeedback: window.Telegram.WebApp.HapticFeedback,
      });
    } else {
      console.log('Telegram WebApp not available');
    }
  };

  return (
    <div className="photo-uploader">
      <div style={{ 
        padding: '20px', 
        border: '2px dashed #ccc', 
        borderRadius: '8px', 
        marginBottom: '20px',
        backgroundColor: '#f9f9f9'
      }}>
        <h4>Android File Upload Test</h4>
        
        <div style={{ marginBottom: '15px' }}>
          <button 
            onClick={testFileAPI}
            style={{
              background: '#007bff',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              marginRight: '10px',
              cursor: 'pointer'
            }}
          >
            Test File API
          </button>
          
          <button 
            onClick={testFileInput}
            style={{
              background: '#28a745',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              marginRight: '10px',
              cursor: 'pointer'
            }}
          >
            Test File Input
          </button>
          
          <button 
            onClick={testTelegramAPI}
            style={{
              background: '#ffc107',
              color: 'black',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Test Telegram API
          </button>
        </div>
        
        {Object.keys(debugInfo).length > 0 && (
          <div style={{ 
            fontSize: '12px', 
            fontFamily: 'monospace',
            backgroundColor: 'white',
            padding: '10px',
            borderRadius: '4px',
            border: '1px solid #ddd'
          }}>
            <h5>Debug Info:</h5>
            <pre>{JSON.stringify(debugInfo, null, 2)}</pre>
          </div>
        )}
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
          <button type="button" className="remove-btn" onClick={() => {
            const item = photos[i];
            if (item?.url?.startsWith('blob:')) URL.revokeObjectURL(item.url);
            onChange(photos.filter((_, index) => index !== i));
          }}>×</button>
        </div>
      ))}

      {photos.length < 5 && (
        <div 
          className="add-photo"
          onClick={testFileInput}
          style={{ cursor: 'pointer' }}
        >
          <span className="plus">+</span>
          <span className="txt">Test File Upload</span>
        </div>
      )}
    </div>
  );
} 
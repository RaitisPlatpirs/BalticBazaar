import React from 'react';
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

  const handleChoose = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const remain = 5 - photos.length;
    const selected = files.slice(0, remain);
    for (const file of selected) {
            let processed = file;
      if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
        try {
          processed = await imageCompression(file, {
            maxSizeMB: MAX_UPLOAD_MB,
            maxWidthOrHeight: 1600,
            useWebWorker: true,
          });
        } catch (err) {
          console.error('compression error', err);
        }
      }

      const localUrl = URL.createObjectURL(processed);
            // add local preview first
      // preview with processed file reference
      onChange(curr => [...curr, { file: processed, url: localUrl }]);

      (async () => {
        const fd = new FormData();
                fd.append('file', processed);
        try {
          const res = await fetch(`${API}/api/upload`, { method: 'POST', body: fd });
          const j = await res.json();
          if (j.url) {
            onChange(curr => {
              let replaced = false;
              const updated = curr.map(p => {
                if (p.url === localUrl) {
                  replaced = true;
                  return { ...p, url: j.url };
                }
                return p;
              });
              if (replaced) URL.revokeObjectURL(localUrl);
              return updated;
            });
          }
        } catch (err) {
          console.error(err);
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

  return (
    <div className="photo-uploader">
      {photos.map((p, i) => (
        <div className="photo-thumb" key={i}>
          <img src={p.url} alt="preview" />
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

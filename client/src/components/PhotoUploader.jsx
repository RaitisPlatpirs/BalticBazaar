import React from 'react';
import PhotoUploaderSimple from './PhotoUploaderSimple';
import PhotoUploaderTelegram from './PhotoUploaderTelegram';

/**
 * Smart photo uploader that automatically chooses the best implementation
 * based on the environment (Telegram MiniApp vs regular web)
 */
export default function PhotoUploader({ photos = [], onChange }) {
  const isTg = !!window?.Telegram?.WebApp;
  
  // Use Telegram-specific uploader if in Telegram MiniApp
  if (isTg) {
    return <PhotoUploaderTelegram photos={photos} onChange={onChange} />;
  }
  
  // Use regular uploader for web browsers
  return <PhotoUploaderSimple photos={photos} onChange={onChange} />;
}
import React from 'react';
import PhotoUploaderSimple from './PhotoUploaderSimple';

/**
 * Photo uploader component - uses improved simple uploader for all environments
 */
export default function PhotoUploader({ photos = [], onChange }) {
  // Use the improved simple uploader for all environments
  // It handles both Telegram MiniApp and regular browsers well
  return <PhotoUploaderSimple photos={photos} onChange={onChange} />;
}
// Lightweight client-side logger for Telegram Android MiniApp
// Captures console logs & errors and sends them to backend /api/client-log

import { API } from './api';

function safeString(v) {
  try {
    if (typeof v === 'string') return v;
    return JSON.stringify(v);
  } catch (_) {
    return String(v);
  }
}

function send(level, args) {
  // Avoid blocking the main thread; fire-and-forget
  try {
    fetch(`${API}/api/client-log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        level,
        msg: args.map(safeString).join(' '),
        ua: navigator.userAgent,
      }),
    });
  } catch (_) {
    /* ignore */
  }
}

['log', 'info', 'warn', 'error'].forEach((level) => {
  const original = console[level] ? console[level].bind(console) : () => {};
  console[level] = (...args) => {
    original(...args);
    send(level, args);
  };
});

window.addEventListener('error', (e) => {
  send('error', [e.message, e.filename, e.lineno, e.colno, e.error?.stack]);
});

window.addEventListener('unhandledrejection', (e) => {
  send('error', ['UnhandledRejection', e.reason]);
});

// Determine API base dynamically: use env var if set, otherwise localhost in dev, or relative path in production
let apiBase = '';

// Production default
const PROD_API = 'https://market-backend.fly.dev';
if (typeof process !== 'undefined' && process.env && process.env.REACT_APP_API) {
  apiBase = process.env.REACT_APP_API;
} else if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
  apiBase = 'http://localhost:4001';
}

export const API = apiBase || PROD_API;

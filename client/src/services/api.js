import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('estatehub_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const formatCurrency = (amount, listingType = 'buy') => {
  const num = Number(amount || 0);
  let formatted;
  if (listingType !== 'rent' && num >= 10000000) {
    formatted = `₹${(num / 10000000).toFixed(2)} Cr`;
  } else if (listingType !== 'rent' && num >= 100000) {
    formatted = `₹${(num / 100000).toFixed(2)} Lac`;
  } else {
    formatted = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num);
  }
  return listingType === 'rent' ? `${formatted}/mo` : formatted;
};

export const FALLBACK_PROPERTY_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#064e3b"/>
          <stop offset="100%" stop-color="#0f766e"/>
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#g)"/>
      <path d="M220 350 L400 180 L580 350 Z" fill="#ffffff" fill-opacity="0.18"/>
      <rect x="275" y="290" width="250" height="120" rx="8" fill="#ffffff" fill-opacity="0.22"/>
      <text x="400" y="455" font-family="sans-serif" font-size="22" fill="#d1fae5" text-anchor="middle">EstateHub Property Preview</text>
    </svg>`
  );

export default api;

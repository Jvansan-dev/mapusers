/**
 * Serviço de API - centraliza todas as chamadas ao backend
 */

import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Configura axios com token automaticamente
const api = axios.create({ baseURL: API_BASE });

// Interceptor: adiciona token em todas as requisições
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mapusers_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor: trata erros de autenticação
// Só redireciona se for rota protegida (não auth)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    const isAuthRoute = url.includes('/auth/');
    if (!isAuthRoute && (err.response?.status === 401 || err.response?.status === 403)) {
      localStorage.removeItem('mapusers_token');
      localStorage.removeItem('mapusers_user');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// ─── Localizações ──────────────────────────────────────────────────────────────
export const locationsAPI = {
  getAll: () => api.get('/locations'),
  save: (coords) => api.post('/locations', coords),
  delete: () => api.delete('/locations'),
};

// ─── Geocodificação reversa (Nominatim / OpenStreetMap - gratuito, sem API key) ──
// Nunca lança exceção — sempre retorna string ou null
export const reverseGeocode = async (lat, lng) => {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000); // timeout 5s

    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1&accept-language=pt-BR`,
      {
        headers: { 'Accept-Language': 'pt-BR' },
        signal: controller.signal
      }
    );
    clearTimeout(timeout);

    if (!res.ok) return null;
    const data = await res.json();
    if (!data || data.error) return null;

    const a = data.address || {};

    // Monta endereço legível priorizando rua > bairro > cidade > estado
    const partes = [
      a.road || a.pedestrian || a.footway || a.path || a.street,
      a.house_number ? `nº ${a.house_number}` : null,
      a.neighbourhood || a.suburb || a.quarter,
      a.city || a.town || a.village || a.municipality,
      a.state,
    ].filter(Boolean);

    return partes.length > 0 ? partes.join(', ') : (data.display_name || null);
  } catch {
    // Falha silenciosa — salva localização mesmo sem endereço
    return null;
  }
};

// ─── Usuários ──────────────────────────────────────────────────────────────────
export const usersAPI = {
  getMe: () => api.get('/users/me'),
  updateMe: (data) => api.put('/users/me', data),
  getAll: () => api.get('/users'),
};

export default api;

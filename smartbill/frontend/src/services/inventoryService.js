import { apiRequest } from './api';

export const listProducts = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/products${qs ? `?${qs}` : ''}`);
};

export const listGstRates = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/gst-rates${qs ? `?${qs}` : ''}`);
};

export const listInventory = (lowStock = false) =>
  apiRequest(`/inventory${lowStock ? '?low_stock=true' : ''}`);

export const listStockMovements = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/inventory/movements${qs ? `?${qs}` : ''}`);
};

export const adjustStock = (payload) =>
  apiRequest('/inventory/adjust', { method: 'POST', body: JSON.stringify(payload) });

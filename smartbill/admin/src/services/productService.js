import { apiRequest } from './api';

export const listProducts = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/products${qs ? `?${qs}` : ''}`);
};

export const createProduct = (payload) =>
  apiRequest('/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateProduct = (id, payload) =>
  apiRequest(`/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const deactivateProduct = (id) =>
  apiRequest(`/products/${id}/deactivate`, {
    method: 'PATCH',
  });

export const listGstRates = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/gst-rates${qs ? `?${qs}` : ''}`);
};

export const createGstRate = (payload) =>
  apiRequest('/gst-rates', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateGstRate = (id, payload) =>
  apiRequest(`/gst-rates/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

import { apiRequest } from './api';

export const createInvoice = (payload) =>
  apiRequest('/invoices', { method: 'POST', body: JSON.stringify(payload) });

export const listInvoices = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/invoices${qs ? `?${qs}` : ''}`);
};

export const getInvoiceById = (id) => apiRequest(`/invoices/${id}`);

export const cancelInvoice = (id) =>
  apiRequest(`/invoices/${id}/cancel`, { method: 'PATCH' });

export const createPurchase = (payload) =>
  apiRequest('/purchases', { method: 'POST', body: JSON.stringify(payload) });

export const listPurchases = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/purchases${qs ? `?${qs}` : ''}`);
};

export const listParties = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/parties${qs ? `?${qs}` : ''}`);
};

export const createParty = (payload) =>
  apiRequest('/parties', { method: 'POST', body: JSON.stringify(payload) });

export const deactivateParty = (id) =>
  apiRequest(`/parties/${id}/deactivate`, { method: 'PATCH' });

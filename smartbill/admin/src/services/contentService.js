import { apiRequest } from './api';

export const getBusinessSettings = () => apiRequest('/business-settings');

export const saveBusinessSettings = (payload) =>
  apiRequest('/business-settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const getGstSummary = (year, month) =>
  apiRequest(`/reports/gst-summary?year=${year}&month=${month}`);

export const getSalesReport = (from, to) => {
  const qs = new URLSearchParams({ ...(from ? { from } : {}), ...(to ? { to } : {}) }).toString();
  return apiRequest(`/reports/sales${qs ? `?${qs}` : ''}`);
};

export const getPurchaseReport = (from, to) => {
  const qs = new URLSearchParams({ ...(from ? { from } : {}), ...(to ? { to } : {}) }).toString();
  return apiRequest(`/reports/purchases${qs ? `?${qs}` : ''}`);
};

export const getExpenseReport = (from, to) => {
  const qs = new URLSearchParams({ ...(from ? { from } : {}), ...(to ? { to } : {}) }).toString();
  return apiRequest(`/reports/expenses${qs ? `?${qs}` : ''}`);
};

export const getLowStockReport = () => apiRequest('/reports/low-stock');

export const getProfitLossReport = (from, to) => {
  const qs = new URLSearchParams({ ...(from ? { from } : {}), ...(to ? { to } : {}) }).toString();
  return apiRequest(`/reports/profit-loss${qs ? `?${qs}` : ''}`);
};

export const listNews = () => apiRequest('/news?include_inactive=true');
export const createNews = (payload) =>
  apiRequest('/news', { method: 'POST', body: JSON.stringify(payload) });
export const updateNews = (id, payload) =>
  apiRequest(`/news/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });

export const listSchemes = () => apiRequest('/schemes?include_inactive=true');
export const createScheme = (payload) =>
  apiRequest('/schemes', { method: 'POST', body: JSON.stringify(payload) });
export const updateScheme = (id, payload) =>
  apiRequest(`/schemes/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });

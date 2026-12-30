import { apiRequest } from './api';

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

export const listExpenseCategories = () => apiRequest('/expenses/categories');

export const listExpenses = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/expenses${qs ? `?${qs}` : ''}`);
};

export const createExpense = (payload) =>
  apiRequest('/expenses', { method: 'POST', body: JSON.stringify(payload) });

export const listNews = () => apiRequest('/news');
export const listSchemes = () => apiRequest('/schemes');

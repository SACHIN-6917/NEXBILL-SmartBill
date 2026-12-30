import { apiRequest } from './api';

export const loginUser = (email, password) =>
  apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

export const registerUser = (full_name, email, password) =>
  apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ full_name, email, password }),
  });

export const startOAuth = (provider) => apiRequest(`/auth/oauth/${provider}`);

export const getCurrentUser = () => apiRequest('/auth/me');

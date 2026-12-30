import { apiRequest } from './api';

export const loginAdmin = (email, password) =>
  apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

export const getCurrentUser = () => apiRequest('/auth/me');

export const listUsers = () => apiRequest('/users');

export const createUser = (payload) =>
  apiRequest('/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateUser = (id, payload) =>
  apiRequest(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const deactivateUser = (id) =>
  apiRequest(`/users/${id}/deactivate`, {
    method: 'PATCH',
  });

export const resetUserPassword = (id, temporary_password) =>
  apiRequest(`/users/${id}/reset-password`, {
    method: 'POST',
    body: JSON.stringify({ temporary_password }),
  });

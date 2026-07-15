import { apiClient } from './client';
import type { ApiResponse, AuthCredentials, LoginResponse, UserProfile } from '../types';

// POST /public/create-user — register a new account
export async function signup(credentials: AuthCredentials): Promise<UserProfile> {
  const res = await apiClient.post<ApiResponse<UserProfile>>('/public/create-user', credentials);
  if (!res.data.data) throw new Error(res.data.message || 'Registration failed');
  return res.data.data;
}

// POST /public/login — returns a raw LoginResponse (not wrapped in ApiResponse)
export async function login(credentials: AuthCredentials): Promise<LoginResponse> {
  const res = await apiClient.post<LoginResponse>('/public/login', credentials);
  return res.data;
}

// PUT /user — update username and/or password
export async function updateProfile(payload: { userName?: string; password?: string }): Promise<UserProfile> {
  const res = await apiClient.put<ApiResponse<UserProfile>>('/user', payload);
  if (!res.data.data) throw new Error(res.data.message || 'Update failed');
  return res.data.data;
}

// DELETE /user — delete the authenticated account
export async function deleteAccount(): Promise<void> {
  await apiClient.delete<ApiResponse<void>>('/user');
}

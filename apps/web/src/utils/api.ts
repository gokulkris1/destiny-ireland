import axios, { type AxiosRequestConfig } from 'axios';
import { supabase } from './supabase';

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'https://destiny-ireland-api-ewyxaji4iq-ew.a.run.app/api/v1',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Supabase JWT to every request
instance.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

// Unwrap data and handle errors globally
instance.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      window.location.href = '/auth/login';
    }
    return Promise.reject(err.response?.data ?? err);
  }
);

// Typed wrapper: methods return T (not AxiosResponse<T>) because the response
// interceptor unwraps `res.data`.
type Api = {
  get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>;
  post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  patch<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T>;
};

const api = instance as unknown as Api;
export default api;


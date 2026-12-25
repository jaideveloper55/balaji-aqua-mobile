// src/api/client.ts
// Axios with token, company and auto token refresh
import axios, {
  isAxiosError,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import Constants from "expo-constants";
import { useAuth } from "../stores/auth";

function apiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv;
  // In dev, use the computer's address: "localhost" is the phone itself
  const host = Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";
  return `http://${host}:3000/api/v1`;
}

export const api = axios.create({ baseURL: apiUrl(), timeout: 15000 });

type RetryConfig = InternalAxiosRequestConfig & { retried?: boolean };

const isAuthCall = (url = "") =>
  url.includes("/auth/login") || url.includes("/auth/refresh");

api.interceptors.request.use((config) => {
  if (isAuthCall(config.url)) return config;
  const { accessToken, companyId } = useAuth.getState();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  if (companyId) config.headers["X-Company-Id"] = companyId;
  return config;
});

// Requests that fail together share one refresh
let refreshing: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const { refreshToken } = useAuth.getState();
  const { data } = await api.post<{ accessToken: string }>(
    "/auth/refresh",
    {},
    { headers: { Authorization: `Bearer ${refreshToken}` } }
  );
  // Signed out while this was on its way
  if (useAuth.getState().refreshToken !== refreshToken) {
    throw new Error("Signed out");
  }
  useAuth.getState().setAccessToken(data.accessToken);
  return data.accessToken;
}

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as RetryConfig | undefined;
  const expired =
    error.response?.status === 401 &&
    config &&
    !config.retried &&
    !isAuthCall(config.url) &&
    useAuth.getState().refreshToken;
  if (!expired) throw error;

  config.retried = true;
  try {
    refreshing ??= refreshAccessToken().finally(() => {
      refreshing = null;
    });
    await refreshing;
  } catch (refreshError) {
    // Sign out only when the server refuses, not on a weak network
    if (isAxiosError(refreshError) && refreshError.response?.status === 401) {
      useAuth.getState().signOut();
    }
    throw refreshError;
  }
  return api(config); // the request interceptor adds the new token
});

// A message that can be shown to the user
export function errorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "Can't reach the server. Check your internet and try again.";
    }
    // Nest sends one message or a list
    const message = (error.response.data as { message?: string | string[] })
      ?.message;
    const text = Array.isArray(message) ? message[0] : message;
    if (text && error.response.status < 500) return text;
  }
  return "Something went wrong. Please try again.";
}

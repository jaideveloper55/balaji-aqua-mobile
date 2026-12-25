// src/lib/secureStorage.ts
// Encrypted login storage; localStorage on web
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const isWeb = Platform.OS === "web";

export async function readItem(key: string): Promise<string | null> {
  try {
    if (isWeb) {
      return typeof localStorage === "undefined"
        ? null
        : localStorage.getItem(key);
    }
    return await SecureStore.getItemAsync(key);
  } catch {
    return null; // unreadable (for example after a phone restore): sign in again
  }
}

export async function writeItem(key: string, value: string): Promise<void> {
  if (isWeb) localStorage.setItem(key, value);
  else await SecureStore.setItemAsync(key, value);
}

export async function removeItem(key: string): Promise<void> {
  if (isWeb) localStorage.removeItem(key);
  else await SecureStore.deleteItemAsync(key);
}

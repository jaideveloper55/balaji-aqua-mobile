// src/stores/auth.ts
// Signed-in user, kept in encrypted storage
import { create } from "zustand";
import { readItem, removeItem, writeItem } from "../lib/secureStorage";
import type { LoginResponse, User } from "../types/auth";

// Separate keys: some phones limit a value to 2 KB
const KEYS = {
  access: "auth.accessToken",
  refresh: "auth.refreshToken",
  profile: "auth.profile",
} as const;

type AuthState = {
  ready: boolean; // false until the saved login has been read
  user: User | null; // null = signed out
  companyId: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  restore: () => Promise<void>;
  signIn: (login: LoginResponse) => Promise<void>;
  setAccessToken: (token: string) => void;
  signOut: () => void;
};

const signedOut = {
  user: null,
  companyId: null,
  accessToken: null,
  refreshToken: null,
};

export const useAuth = create<AuthState>()((set) => ({
  ready: false,
  ...signedOut,

  restore: async () => {
    const [accessToken, refreshToken, profile] = await Promise.all([
      readItem(KEYS.access),
      readItem(KEYS.refresh),
      readItem(KEYS.profile),
    ]);
    try {
      if (accessToken && refreshToken && profile) {
        const { user, companyId } = JSON.parse(profile);
        set({ ready: true, user, companyId, accessToken, refreshToken });
        return;
      }
    } catch {
      // Damaged data: go to login
    }
    set({ ready: true, ...signedOut });
  },

  signIn: async (login) => {
    const { user, activeCompanyId: companyId } = login;
    const { accessToken, refreshToken } = login;
    try {
      await Promise.all([
        writeItem(KEYS.access, accessToken),
        writeItem(KEYS.refresh, refreshToken),
        writeItem(KEYS.profile, JSON.stringify({ user, companyId })),
      ]);
    } catch {
      // Not saved: works now, sign in again next time
    }
    set({ user, companyId, accessToken, refreshToken });
  },

  setAccessToken: (accessToken) => {
    set({ accessToken });
    writeItem(KEYS.access, accessToken).catch(() => {});
  },

  // This phone only; /auth/logout would sign out the web too
  signOut: () => {
    set(signedOut);
    for (const key of Object.values(KEYS)) removeItem(key).catch(() => {});
  },
}));

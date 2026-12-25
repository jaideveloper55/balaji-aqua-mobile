// src/types/auth.ts
export type Role = "SUPER_ADMIN" | "ADMIN" | "STAFF" | "DELIVERY_BOY";

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
};

// POST /auth/login
export type LoginResponse = {
  user: User;
  companies: { id: string; name: string; type: string }[];
  activeCompanyId: string;
  accessToken: string;
  refreshToken: string;
};

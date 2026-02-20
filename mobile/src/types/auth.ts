export type Role = 'CLIENT' | 'MASTER' | 'ADMIN';

export type LoginDto = {
  email: string;
  password: string;
};

export type RegisterDto = {
  email: string;
  phone: string;
  password: string;
  role: Role;
  firstName?: string;
  lastName?: string;
  city?: string;
  category?: string;
  description?: string;
};

export type RefreshTokenDto = {
  refreshToken: string;
};

export type MeResponse = Record<string, unknown> & {
  id: string;
  email: string;
  role?: Role;
  firstName?: string;
  lastName?: string;
};

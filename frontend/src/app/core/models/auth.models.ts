export type UserRole = 'Admin' | 'Dispatcher' | 'Driver';

// what we send to POST /api/auth/login
export interface LoginRequest {
  email: string;
  password: string;
}

// what the API returns on a successful login
export interface LoginResponse {
  token: string;
  expiresAt: string;
  role: UserRole;
  mustChangePassword: boolean;
}

// what we send to POST /api/auth/register
export interface RegisterRequest {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
}

// what the API returns after a successful registration
export interface RegisterResponse {
  id: number;
  fullName: string;
  email: string;
}

// what we send to POST /api/auth/reset-password
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

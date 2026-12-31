import { PLATFORM_ID, Service, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ResetPasswordRequest,
  UserRole,
} from '../models/auth.models';

@Service()
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  login(body: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, body)
      .pipe(tap((res) => this.saveSession(res))); // tap allows us to save the token.
  }
  // creates a Driver account, the user logs in afterwards
  register(body: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${environment.apiUrl}/auth/register`, body);
  }

  // always answers the same way whether the email is registered or not
  // the message here as the api returns
  forgotPassword(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${environment.apiUrl}/auth/forgot-password`, {
      email,
    });
  }
  // sets the new password with the token from the email link
  resetPassword(body: ResetPasswordRequest): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/auth/reset-password`, body);
  }
  // the token info is part of every http request.
  getToken(): string | null {
    if (!this.isBrowser) return null;

    const expiresAt = localStorage.getItem('expiresAt');
    if (expiresAt && new Date(expiresAt) <= new Date()) {
      this.logout();
    }
    return localStorage.getItem('token');
  }
  getRole(): UserRole | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem('role') as UserRole | null;
  }
  logout(): void {
    if (!this.isBrowser) return;
    localStorage.removeItem('token');
    localStorage.removeItem('expiresAt');
    localStorage.removeItem('role');
  }
  private saveSession(res: LoginResponse): void {
    if (!this.isBrowser) return;
    localStorage.setItem('token', res.token);
    localStorage.setItem('expiresAt', res.expiresAt);
    localStorage.setItem('role', res.role);
  }
}

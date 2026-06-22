import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

interface LoginResponse {
  token: string;
}

@Service()
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5246/api/auth';
  private tokenKey = 'booklibrary_token';
  private usernameKey = 'booklibrary_username';
  private listeners: Array<() => void> = [];

  onChange(callback: () => void): void {
    this.listeners.push(callback);
  }

  private notify(): void {
    this.listeners.forEach(cb => cb());
  }

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { username, password }).pipe(
      tap(res => {
        localStorage.setItem(this.tokenKey, res.token);
        localStorage.setItem(this.usernameKey, username);
        this.notify();
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.usernameKey);
    this.notify();
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getUsername(): string | null {
    return localStorage.getItem(this.usernameKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { User, LoginRequest, RegisterRequest, AuthResponse } from '../../shared/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly BASE = `${environment.gatewayUrl}/auth`;

  private userSubject = new BehaviorSubject<User | null>(this.loadUser());
  currentUser$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadMe().subscribe({
      error: () => {
        this.logout();
      }
    });
  }

  get currentUser(): User | null {
    return this.userSubject.value;
  }

  login(data: LoginRequest): Observable<void> {
  return this.http.post<void>(
    `${this.BASE}/login`,
    data,
    { withCredentials: true }
  );
}

  loadMe(): Observable<User> {
    return this.http.get<User>(
      `${this.BASE}/me`,
      { withCredentials: true }
    ).pipe(
      tap(user => {
        localStorage.setItem('user', JSON.stringify(user));
        this.userSubject.next(user);
      })
    );
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.BASE}/register`, data, { withCredentials: true });
  }

  refresh(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.BASE}/refresh`, {}, { withCredentials: true }).pipe(
      tap(res => {
        if (res.token) {
          localStorage.setItem('token', res.token);
          const user = this.currentUser;
          if (user) {
            user.token = res.token;
            localStorage.setItem('user', JSON.stringify(user));
            this.userSubject.next(user);
          }
        }
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.userSubject.next(null);
  }

  isLoggedIn(): boolean {
    return !!this.currentUser;
  }

  isAdmin(): boolean {
    return this.currentUser?.role === 'ADMIN';
  }

  getToken(): string | null {
    return localStorage.getItem('token') || this.currentUser?.token || null;
  }

  private loadUser(): User | null {
    try {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
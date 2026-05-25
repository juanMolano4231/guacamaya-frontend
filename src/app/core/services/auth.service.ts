import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable, switchMap, tap } from 'rxjs';
import { User, LoginRequest, RegisterRequest, AuthResponse } from '../../shared/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly BASE = `${environment.gatewayUrl}/auth`;

  private userSubject = new BehaviorSubject<User | null>(this.loadUser());
  currentUser$ = this.userSubject.asObservable();

  private meLoaded = false;

  constructor(private http: HttpClient) { }

  get currentUser(): User | null {
    return this.userSubject.value;
  }

  login(data: LoginRequest): Observable<User> {
    return this.http.post<void>(
      `${this.BASE}/login`,
      data,
      { withCredentials: true }
    ).pipe(
      switchMap(() => this.loadMe())
    );
  }

  bootstrap(): void {
    this.loadMe().subscribe({
      error: () => this.logout()
    });
  }

  loadMe(): Observable<User> {
    return this.http.get<User>(`${this.BASE}/me`, { withCredentials: true }).pipe(
      tap(user => {
        this.meLoaded = true;
        localStorage.setItem('user', JSON.stringify(user));
        this.userSubject.next(user);
      })
    );
  }

  ensureUserLoaded(): Observable<User | null> {
    if (this.meLoaded && this.currentUser) {
      return new Observable(sub => {
        sub.next(this.currentUser);
        sub.complete();
      });
    }

    return this.loadMe().pipe(
      catchError(() => {
        this.logout();
        return [null];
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
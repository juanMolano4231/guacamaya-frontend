import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-bg">
        <div class="bg-grid"></div>
        <div class="bg-glow"></div>
      </div>
      <div class="auth-box fade-in">
        <div class="auth-logo">🦜</div>
        <h1 class="auth-title">Guacamaya</h1>
        <p class="auth-sub">Inicia sesión para continuar</p>

        <div class="alert alert-error" *ngIf="error">{{ error }}</div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="form-label">Usuario</label>
            <input class="form-input" formControlName="username" placeholder="tu_usuario"
              [class.error]="submitted && form.controls['username'].invalid">
          </div>
          <div class="form-group">
            <label class="form-label">Contraseña</label>
            <input class="form-input" type="password" formControlName="password" placeholder="••••••••"
              [class.error]="submitted && form.controls['password'].invalid">
          </div>
          <button class="btn btn-primary btn-lg auth-btn" type="submit" [disabled]="loading">
            <span *ngIf="loading" class="btn-spinner"></span>
            {{ loading ? 'Entrando...' : 'Iniciar sesión' }}
          </button>
        </form>

        <p class="auth-footer">
          ¿Sin cuenta? <a routerLink="/register" class="auth-link">Regístrate</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
    }
    .auth-bg { position: fixed; inset: 0; z-index: 0; }
    .bg-grid {
      position: absolute; inset: 0;
      background-image:
        linear-gradient(var(--clr-border) 1px, transparent 1px),
        linear-gradient(90deg, var(--clr-border) 1px, transparent 1px);
      background-size: 48px 48px;
      opacity: 0.4;
    }
    .bg-glow {
      position: absolute;
      width: 600px; height: 600px;
      background: radial-gradient(circle, rgba(184,245,66,0.06) 0%, transparent 70%);
      top: 50%; left: 50%;
      transform: translate(-50%, -50%);
    }
    .auth-box {
      position: relative; z-index: 1;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      padding: 48px 40px;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 24px 80px rgba(0,0,0,0.4);
    }
    .auth-logo { font-size: 2.5rem; text-align: center; margin-bottom: 8px; }
    .auth-title {
      font-family: var(--font-display);
      font-size: 2rem;
      font-weight: 800;
      text-align: center;
      color: var(--clr-accent);
      letter-spacing: -0.03em;
      margin-bottom: 4px;
    }
    .auth-sub { text-align: center; color: var(--clr-text-muted); margin-bottom: 32px; font-size: 0.9rem; }
    .auth-btn { width: 100%; justify-content: center; }
    .btn-spinner {
      width: 16px; height: 16px;
      border: 2px solid rgba(0,0,0,0.3);
      border-top-color: #0d0f0e;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
      display: inline-block;
    }
    .auth-footer { text-align: center; margin-top: 24px; color: var(--clr-text-muted); font-size: 0.875rem; }
    .auth-link { color: var(--clr-accent); font-weight: 600; }
    .auth-link:hover { text-decoration: underline; }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  error = '';
  submitted = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private cartService: CartService,
    private router: Router
  ) {
    this.form = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    this.submitted = true;
    if (this.form.invalid) return;

    this.loading = true;
    this.error = '';

    this.authService.login(this.form.value).subscribe({
      next: () => {
        this.authService.loadMe().subscribe({
          next: (user) => {
            this.loading = false;
            this.cartService.refreshCount();

            if (user.role === 'ADMIN') {
              this.router.navigate(['/admin/products']);
            } else {
              this.router.navigate(['/products']);
            }
          },
          error: () => {
            this.loading = false;
            this.router.navigate(['/login']);
          }
        });
      },
      error: (err) => {
        this.error = err.error?.message || 'Credenciales incorrectas';
        this.loading = false;
      }
    });
  }
}
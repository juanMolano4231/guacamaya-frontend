import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <div class="app-shell" [class.no-nav]="!isLoggedIn">
      <nav class="navbar" *ngIf="isLoggedIn">
        <div class="nav-brand">
          <a [routerLink]="isAdmin ? '/admin/products' : '/products'" class="brand-link">
            <span class="brand-icon">🦜</span>
            <span class="brand-name">Guacamaya</span>
          </a>
        </div>

        <div class="nav-links">
          <a [routerLink]="getProductsRoute()" routerLinkActive="active" class="nav-link">
  Productos
</a>

<a [routerLink]="getCartRoute()" routerLinkActive="active" class="nav-link cart-link">
  Carrito
</a>

<a [routerLink]="getOrdersRoute()" routerLinkActive="active" class="nav-link">
  Pedidos
</a>

<a [routerLink]="getPaymentsRoute()" routerLinkActive="active" class="nav-link">
  Pagos
</a>

          <div class="nav-divider" *ngIf="isAdmin"></div>

          <a routerLink="/admin"
             routerLinkActive="active"
             class="nav-link admin-link"
             *ngIf="isAdmin">
            Admin
          </a>
        </div>

        <div class="nav-user">
          <span class="user-name">{{ username }}</span>
          <button class="btn btn-ghost btn-sm" (click)="logout()">Salir</button>
        </div>
      </nav>

      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-shell { min-height: 100vh; display: flex; flex-direction: column; }

    .navbar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(13,15,14,0.9);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--clr-border);
      display: flex;
      align-items: center;
      gap: 32px;
      padding: 0 32px;
      height: 60px;
    }

    .brand-link {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
    }
    .brand-icon { font-size: 1.3rem; }
    .brand-name {
      font-family: var(--font-display);
      font-size: 1.1rem;
      font-weight: 800;
      color: var(--clr-accent);
      letter-spacing: -0.02em;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 4px;
      flex: 1;
    }

    .nav-link {
      padding: 6px 14px;
      border-radius: var(--radius);
      font-family: var(--font-display);
      font-size: 0.825rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--clr-text-muted);
      transition: var(--transition);
      position: relative;
    }
    .nav-link:hover { color: var(--clr-text); background: var(--clr-surface-2); }
    .nav-link.active { color: var(--clr-accent); }

    .cart-link { display: flex; align-items: center; gap: 6px; }
    .cart-badge {
      background: var(--clr-accent);
      color: #0d0f0e;
      font-size: 0.65rem;
      font-weight: 800;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .nav-divider { width: 1px; height: 20px; background: var(--clr-border); margin: 0 8px; }

    .admin-link { color: var(--clr-warn) !important; }
    .admin-link:hover { background: rgba(245,166,35,0.1) !important; }

    .nav-user {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-left: auto;
    }
    .user-name {
      font-size: 0.85rem;
      color: var(--clr-text-muted);
    }

    .main-content {
      flex: 1;
      padding: 40px 32px;
      max-width: 1280px;
      margin: 0 auto;
      width: 100%;
    }

    .no-nav .main-content { padding: 0; max-width: none; }

    @media (max-width: 768px) {
      .navbar { padding: 0 16px; gap: 16px; }
      .nav-links { gap: 2px; }
      .nav-link { padding: 5px 10px; font-size: 0.75rem; }
      .user-name { display: none; }
      .main-content { padding: 24px 16px; }
    }
  `]
})
export class AppComponent implements OnInit {
  isLoggedIn = false;
  isAdmin = false;
  username = '';
  cartCount = 0;

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private router: Router
  ) { }

  ngOnInit() {
    this.authService.bootstrap();

    this.authService.currentUser$.subscribe(user => {
      this.isLoggedIn = !!user;
      this.isAdmin = user?.role === 'ADMIN';
      this.username = user?.username || '';
    });

    this.cartService.cartCount$.subscribe(count => {
      this.cartCount = count;
    });

    console.log('ADMIN CHECK', this.authService.isAdmin());
    console.log('USER', this.authService.currentUser);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  getProductsRoute() {
    return this.isAdmin ? '/admin/products' : '/products';
  }

  getCartRoute() {
    return this.isAdmin ? '/admin/carts' : '/cart';
  }

  getOrdersRoute() {
    return this.isAdmin ? '/admin/orders' : '/orders';
  }

  getPaymentsRoute() {
    return this.isAdmin ? '/admin/payments' : '/payments';
  }
}
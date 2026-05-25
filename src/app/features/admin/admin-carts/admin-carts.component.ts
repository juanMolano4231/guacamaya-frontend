import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../../core/services/cart.service';
import { Cart } from '../../../shared/models';

@Component({
  selector: 'app-admin-carts',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fade-in">
      <div class="page-header">
        <h1>Carritos activos</h1>
        <p>{{ carts.length }} carritos en el sistema</p>
      </div>

      <div class="loading-center" *ngIf="loading"><div class="spinner"></div></div>

      <div class="empty-state" *ngIf="!loading && carts.length === 0">
        <div class="icon">🛒</div>
        <h3>Sin carritos activos</h3>
      </div>

      <div class="card" *ngIf="!loading && carts.length > 0">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID Carrito</th>
                <th>Usuario</th>
                <th>Artículos</th>
                <th>Total estimado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let c of carts">
                <td><span class="id-cell">#{{ c.id }}</span></td>
                <td>{{ c.user_id || '—' }}</td>
                <td>{{ c.items?.length || 0 }}</td>
                <td><span class="price">\${{ getTotal(c) | number:'1.2-2' }}</span></td>
                <td>
                  <button class="btn btn-danger btn-sm" (click)="deleteCart(c.id)"
                    [disabled]="deletingId === c.id">
                    {{ deletingId === c.id ? '...' : 'Eliminar' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .id-cell { font-family: var(--font-display); font-weight: 700; color: var(--clr-accent); }
    .price { font-family: var(--font-display); font-weight: 600; }
  `]
})
export class AdminCartsComponent implements OnInit {
  carts: Cart[] = [];
  loading = true;
  deletingId: number | null = null;

  constructor(private cartService: CartService) {}

  ngOnInit() { this.load(); }

  load() {
    this.cartService.getAllCarts().subscribe({
      next: c => { this.carts = c; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  getTotal(cart: Cart): number {
    return cart.total || cart.items?.reduce((s, i) => s + i.price_at_add * i.quantity, 0) || 0;
  }

  deleteCart(id: number) {
    if (!confirm(`¿Eliminar carrito #${id}?`)) return;
    this.deletingId = id;
    this.cartService.adminDeleteCart(id).subscribe({
      next: () => { this.carts = this.carts.filter(c => c.id !== id); this.deletingId = null; },
      error: () => { this.deletingId = null; }
    });
  }
}
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrdersService } from '../../../core/services/orders.service';
import { Order, OrderStatus } from '../../../shared/models';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fade-in">
      <div class="page-header">
        <h1>Gestión de Pedidos</h1>
        <p>{{ orders.length }} pedidos totales</p>
      </div>

      <div class="loading-center" *ngIf="loading"><div class="spinner"></div></div>

      <div class="card" *ngIf="!loading">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Artículos</th>
                <th>Total</th>
                <th>Estado actual</th>
                <th>Cambiar estado</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let o of orders">
                <td><span class="id-cell">#{{ o.id }}</span></td>
                <td>{{ o.items?.length || 0 }}</td>
                <td><span class="price">\${{ getTotal(o) | number:'1.2-2' }}</span></td>
                <td><span class="badge" [class]="getStatusClass(o.status)">{{ o.status }}</span></td>
                <td>
                  <div class="status-ctrl">
                    <select class="form-input select-sm" [(ngModel)]="newStatus[o.id]">
                      <option *ngFor="let s of statuses" [value]="s">{{ s }}</option>
                    </select>
                    <button class="btn btn-ghost btn-sm" (click)="updateStatus(o)"
                      [disabled]="updatingId === o.id || newStatus[o.id] === o.status">
                      {{ updatingId === o.id ? '...' : '✓' }}
                    </button>
                  </div>
                </td>
                <td class="date-cell">{{ o.created_at | date:'dd/MM/yy' }}</td>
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
    .date-cell { color: var(--clr-text-muted); font-size: 0.85rem; }
    .status-ctrl { display: flex; gap: 8px; align-items: center; }
    .select-sm { padding: 6px 10px; font-size: 0.8rem; width: 140px; }
  `]
})
export class AdminOrdersComponent implements OnInit {
  orders: Order[] = [];
  loading = true;
  updatingId: number | null = null;
  newStatus: Record<number, OrderStatus> = {};
  statuses: OrderStatus[] = ['PENDIENTE', 'PAGADO', 'ENVIADO', 'COMPLETADO', 'CANCELADO'];

  constructor(private ordersService: OrdersService) {}

  ngOnInit() {
    this.ordersService.getOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        orders.forEach(o => this.newStatus[o.id] = o.status);
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  getTotal(o: Order): number {
    return o.total || o.items?.reduce((s, i) => s + i.price * i.quantity, 0) || 0;
  }

  getStatusClass(s: string): string {
    const m: Record<string, string> = { PENDIENTE: 'badge-yellow', PAGADO: 'badge-blue', ENVIADO: 'badge-accent', COMPLETADO: 'badge-green', CANCELADO: 'badge-red' };
    return m[s] || 'badge-yellow';
  }

  updateStatus(order: Order) {
    const status = this.newStatus[order.id];
    this.updatingId = order.id;
    this.ordersService.updateOrderStatus(order.id, status).subscribe({
      next: (updated) => {
        order.status = updated.status;
        this.updatingId = null;
      },
      error: () => { this.updatingId = null; }
    });
  }
}
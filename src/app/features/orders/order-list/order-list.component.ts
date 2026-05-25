import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrdersService } from '../../../core/services/orders.service';
import { Order } from '../../../shared/models';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="fade-in">
      <div class="page-header">
        <h1>Mis Pedidos</h1>
        <p>Historial de órdenes</p>
      </div>

      <div class="loading-center" *ngIf="loading"><div class="spinner"></div></div>

      <div class="empty-state" *ngIf="!loading && orders.length === 0">
        <div class="icon">📋</div>
        <h3>Sin pedidos aún</h3>
        <p>Tus pedidos aparecerán aquí</p>
      </div>

      <div class="card" *ngIf="!loading && orders.length > 0">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Artículos</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let o of orders">
                <td><span class="order-id">#{{ o.id }}</span></td>
                <td>{{ o.items?.length || 0 }} artículo(s)</td>
                <td><span class="price">\${{ getTotal(o) | number:'1.2-2' }}</span></td>
                <td><span class="badge" [class]="getStatusClass(o.status)">{{ o.status }}</span></td>
                <td class="date-cell">{{ o.created_at | date:'dd/MM/yyyy' }}</td>
                <td><a [routerLink]="['/orders', o.id]" class="btn btn-ghost btn-sm">Ver →</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .order-id { font-family: var(--font-display); font-weight: 700; color: var(--clr-accent); }
    .price { font-family: var(--font-display); font-weight: 600; }
    .date-cell { color: var(--clr-text-muted); font-size: 0.85rem; }
  `]
})
export class OrderListComponent implements OnInit {
  orders: Order[] = [];
  loading = true;

  constructor(private ordersService: OrdersService) {}

  ngOnInit() {
    this.ordersService.getOrders().subscribe({
      next: (orders) => { this.orders = orders; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  getTotal(order: Order): number {
    return order.total || order.items?.reduce((s, i) => s + i.price * i.quantity, 0) || 0;
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      'PENDIENTE': 'badge-yellow',
      'PAGADO': 'badge-blue',
      'ENVIADO': 'badge-accent',
      'COMPLETADO': 'badge-green',
      'CANCELADO': 'badge-red'
    };
    return map[status] || 'badge-yellow';
  }
}
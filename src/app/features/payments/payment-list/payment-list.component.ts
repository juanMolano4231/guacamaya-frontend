import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaymentsService } from '../../../core/services/payments.service';
import { Payment } from '../../../shared/models';

@Component({
  selector: 'app-payment-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fade-in">
      <div class="page-header">
        <h1>Pagos</h1>
        <p>Consulta pagos por pedido</p>
      </div>

      <div class="lookup card">
        <div class="lookup-row">
          <div class="form-group" style="flex:1;margin:0">
            <label class="form-label">ID del pedido</label>
            <input class="form-input" type="number" [(ngModel)]="orderId" placeholder="Ej. 1" (keyup.enter)="search()">
          </div>
          <button class="btn btn-primary" (click)="search()" [disabled]="!orderId || loading" style="align-self:flex-end">
            Buscar
          </button>
        </div>
      </div>

      <div class="loading-center" *ngIf="loading"><div class="spinner"></div></div>

      <div class="empty-state" *ngIf="searched && !loading && payments.length === 0">
        <div class="icon">💳</div>
        <h3>Sin pagos para el pedido #{{ orderId }}</h3>
      </div>

      <div class="card" *ngIf="!loading && payments.length > 0">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Pedido</th>
                <th>Método</th>
                <th>Monto</th>
                <th>Estado</th>
                <th>Transacción</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of payments">
                <td><span class="id-cell">#{{ p.id }}</span></td>
                <td>#{{ p.order_id }}</td>
                <td class="method-cell">{{ p.payment_method }}</td>
                <td><span class="price">\${{ p.amount | number:'1.2-2' }}</span></td>
                <td><span class="badge" [class]="getStatusClass(p.status)">{{ p.status }}</span></td>
                <td class="txn-cell">{{ p.transaction_id || '—' }}</td>
                <td class="date-cell">{{ p.created_at | date:'dd/MM/yyyy' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .lookup { margin-bottom: 24px; }
    .lookup-row { display: flex; gap: 16px; align-items: flex-end; }
    .id-cell { font-family: var(--font-display); font-weight: 700; color: var(--clr-accent); }
    .price { font-family: var(--font-display); font-weight: 600; }
    .method-cell { text-transform: capitalize; }
    .txn-cell { font-size: 0.8rem; color: var(--clr-text-muted); font-family: monospace; }
    .date-cell { color: var(--clr-text-muted); font-size: 0.85rem; }
  `]
})
export class PaymentListComponent implements OnInit {
  orderId: number | null = null;
  payments: Payment[] = [];
  loading = false;
  searched = false;

  constructor(private paymentsService: PaymentsService) {}

  ngOnInit() {}

  search() {
    if (!this.orderId) return;
    this.loading = true;
    this.searched = false;
    this.paymentsService.getPaymentsByOrder(this.orderId).subscribe({
      next: (p) => { this.payments = p; this.loading = false; this.searched = true; },
      error: () => { this.payments = []; this.loading = false; this.searched = true; }
    });
  }

  getStatusClass(s: string): string {
    const m: Record<string, string> = { PENDIENTE: 'badge-yellow', COMPLETADO: 'badge-green', FALLIDO: 'badge-red', REEMBOLSADO: 'badge-blue' };
    return m[s] || 'badge-yellow';
  }
}
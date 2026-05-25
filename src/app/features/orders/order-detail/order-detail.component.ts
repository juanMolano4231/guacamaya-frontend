import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrdersService } from '../../../core/services/orders.service';
import { PaymentsService } from '../../../core/services/payments.service';
import { Order, Payment, PaymentMethod } from '../../../shared/models';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="loading-center" *ngIf="loading"><div class="spinner"></div></div>

    <div class="fade-in" *ngIf="!loading && order">
      <button class="btn btn-ghost btn-sm back-btn" (click)="goBack()">← Pedidos</button>

      <div class="order-header">
        <div>
          <h1>Pedido <span class="accent">#{{ order.id }}</span></h1>
          <p>{{ order.created_at | date:'dd/MM/yyyy HH:mm' }}</p>
        </div>
        <span class="badge badge-lg" [class]="getStatusClass(order.status)">{{ order.status }}</span>
      </div>

      <div class="order-grid">
        <div class="card">
          <h2 class="section-title">Artículos</h2>
          <div class="order-items">
            <div class="order-item" *ngFor="let item of order.items">
              <span class="item-product">Producto #{{ item.product_id }}</span>
              <span class="item-qty">x{{ item.quantity }}</span>
              <span class="item-price">\${{ (item.price * item.quantity) | number:'1.2-2' }}</span>
            </div>
            <div class="order-total">
              <span>Total</span>
              <span class="total-val">\${{ getTotal() | number:'1.2-2' }}</span>
            </div>
          </div>
        </div>

        <div class="right-col">
          <!-- Payments block -->
          <div class="card payments-card">
            <h2 class="section-title">Pagos</h2>
            <div class="loading-center" *ngIf="loadingPayments"><div class="spinner"></div></div>
            <div *ngIf="!loadingPayments">
              <div *ngIf="payments.length > 0">
                <div class="payment-row" *ngFor="let p of payments">
                  <div>
                    <p class="payment-method">{{ p.payment_method }}</p>
                    <p class="payment-date">{{ p.created_at | date:'dd/MM/yyyy' }}</p>
                  </div>
                  <div class="payment-right">
                    <span class="badge" [class]="getPaymentClass(p.status)">{{ p.status }}</span>
                    <span class="payment-amount">\${{ p.amount | number:'1.2-2' }}</span>
                  </div>
                </div>
              </div>

              <!-- Create payment form if PENDIENTE -->
              <div class="pay-form" *ngIf="order.status === 'PENDIENTE'">
                <div class="pay-form-title">Registrar pago</div>
                <div class="form-group">
                  <label class="form-label">Método de pago</label>
                  <select class="form-input" [(ngModel)]="paymentMethod">
                    <option value="credit_card">Tarjeta de crédito</option>
                    <option value="debit_card">Tarjeta débito</option>
                    <option value="bank_transfer">Transferencia</option>
                    <option value="cash">Efectivo</option>
                  </select>
                </div>
                <div class="alert alert-error" *ngIf="payError">{{ payError }}</div>
                <div class="alert alert-success" *ngIf="paySuccess">{{ paySuccess }}</div>
                <button class="btn btn-primary" (click)="createPayment()" [disabled]="paying">
                  {{ paying ? 'Procesando...' : 'Pagar \$' + getTotal().toFixed(2) }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .back-btn { margin-bottom: 24px; }
    .order-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 28px; }
    .order-header h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 800; }
    .order-header p { color: var(--clr-text-muted); margin-top: 4px; }
    .accent { color: var(--clr-accent); }
    .badge-lg { font-size: 0.8rem; padding: 6px 14px; }
    .order-grid { display: grid; grid-template-columns: 1fr 360px; gap: 24px; align-items: start; }
    .section-title { font-family: var(--font-display); font-size: 1rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 20px; color: var(--clr-text-muted); }
    .order-item { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--clr-border); }
    .order-item:last-of-type { border-bottom: none; }
    .item-product { flex: 1; font-weight: 500; }
    .item-qty { color: var(--clr-text-muted); font-size: 0.875rem; }
    .item-price { font-family: var(--font-display); font-weight: 700; color: var(--clr-accent); }
    .order-total { display: flex; justify-content: space-between; margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--clr-border); font-weight: 600; }
    .total-val { font-family: var(--font-display); font-size: 1.3rem; font-weight: 800; color: var(--clr-accent); }
    .right-col { display: flex; flex-direction: column; gap: 16px; }
    .payment-row { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--clr-border); }
    .payment-method { font-weight: 600; text-transform: capitalize; }
    .payment-date { font-size: 0.8rem; color: var(--clr-text-muted); margin-top: 2px; }
    .payment-right { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
    .payment-amount { font-family: var(--font-display); font-weight: 700; color: var(--clr-accent); }
    .pay-form { margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--clr-border); }
    .pay-form-title { font-family: var(--font-display); font-weight: 600; margin-bottom: 14px; }
    @media (max-width: 900px) {
      .order-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class OrderDetailComponent implements OnInit {
  order: Order | null = null;
  payments: Payment[] = [];
  loading = true;
  loadingPayments = true;
  paymentMethod: PaymentMethod = 'credit_card';
  paying = false;
  payError = '';
  paySuccess = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ordersService: OrdersService,
    private paymentsService: PaymentsService
  ) { }

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.ordersService.getOrder(id).subscribe({
      next: (o: any) => {
        const order: Order = {
          ...o.order,
          items: o.items || []
        };

        this.order = order;
        this.loading = false;

        if (order.id) {
          this.loadPayments(order.id);
        }
      },

      error: () => {
        this.loading = false;
        this.router.navigate(['/orders']);
      }
    });
  }

  loadPayments(orderId: number) {
    this.loadingPayments = true;
    this.paymentsService.getPaymentsByOrder(orderId).subscribe({
      next: (p) => { this.payments = p; this.loadingPayments = false; },
      error: () => { this.loadingPayments = false; }
    });
  }

  getTotal(): number {
    return this.order?.total || this.order?.items?.reduce((s, i) => s + i.price * i.quantity, 0) || 0;
  }

  getStatusClass(s: string): string {
    const m: Record<string, string> = { PENDIENTE: 'badge-yellow', PAGADO: 'badge-blue', ENVIADO: 'badge-accent', COMPLETADO: 'badge-green', CANCELADO: 'badge-red' };
    return m[s] || 'badge-yellow';
  }

  getPaymentClass(s: string): string {
    const m: Record<string, string> = { PENDIENTE: 'badge-yellow', COMPLETADO: 'badge-green', FALLIDO: 'badge-red', REEMBOLSADO: 'badge-blue' };
    return m[s] || 'badge-yellow';
  }

  goBack() { this.router.navigate(['/orders']); }

  createPayment() {
    if (!this.order) return;
    this.paying = true;
    this.payError = '';
    this.paymentsService.createPayment({
      order_id: this.order.id,
      amount: this.getTotal(),
      payment_method: this.paymentMethod
    }).subscribe({
      next: (p) => {
        this.paySuccess = `Pago #${p.id} registrado correctamente`;
        this.payments.push(p);
        this.paying = false;
      },
      error: (err) => {
        this.payError = err.error?.message || 'Error al procesar pago';
        this.paying = false;
      }
    });
  }
}
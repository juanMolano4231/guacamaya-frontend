import { Component, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrdersService } from '../../core/services/orders.service';
import { Cart, CartItem, OrderItem } from '../../shared/models';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fade-in">
      <div class="page-header">
        <h1>Mi Carrito</h1>
      </div>

      <div class="loading-center" *ngIf="loading"><div class="spinner"></div></div>

      <div class="empty-state" *ngIf="!loading && items.length === 0">
        <div class="icon">🛒</div>
        <h3>Tu carrito está vacío</h3>
        <p>Agrega productos para continuar</p>
      </div>

      <div class="cart-layout" *ngIf="!loading && items.length > 0">
        <div class="cart-items">
          <div class="cart-row" *ngFor="let item of items">
            <div class="item-info">
              <p class="item-name">Producto #{{ item.product_id }}</p>
              <p class="item-price">\${{ item.price_at_add | number:'1.2-2' }} c/u</p>
            </div>
            <div class="item-qty">
              <button class="qty-btn" (click)="updateQty(item, item.quantity - 1)" [disabled]="item.quantity <= 1">−</button>
              <span class="qty-val">{{ item.quantity }}</span>
              <button class="qty-btn" (click)="updateQty(item, item.quantity + 1)">+</button>
            </div>
            <div class="item-subtotal">\${{ (item.price_at_add * item.quantity) | number:'1.2-2' }}</div>
            <button class="btn-remove" (click)="removeItem(item.id)" title="Eliminar">✕</button>
          </div>
        </div>

        <div class="cart-summary card">
          <h2 class="summary-title">Resumen</h2>
          <div class="summary-row">
            <span>Subtotal</span>
            <span>\${{ total | number:'1.2-2' }}</span>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-row total-row">
            <span>Total</span>
            <span class="total-amount">\${{ total | number:'1.2-2' }}</span>
          </div>

          <div class="alert alert-error" *ngIf="orderError">{{ orderError }}</div>
          <div class="alert alert-success" *ngIf="orderSuccess">{{ orderSuccess }}</div>

          <button class="btn btn-primary btn-lg checkout-btn" (click)="checkout()" [disabled]="checkingOut">
            {{ checkingOut ? 'Procesando...' : 'Realizar pedido' }}
          </button>
          <button class="btn btn-ghost clear-btn" (click)="clearCart()">Vaciar carrito</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cart-layout { display: grid; grid-template-columns: 1fr 320px; gap: 28px; align-items: start; }
    .cart-items { background: var(--clr-surface); border: 1px solid var(--clr-border); border-radius: var(--radius-lg); overflow: hidden; }
    .cart-row { display: grid; grid-template-columns: 1fr auto auto auto; gap: 16px; align-items: center; padding: 18px 20px; border-bottom: 1px solid var(--clr-border); transition: background var(--transition); }
    .cart-row:last-child { border-bottom: none; }
    .cart-row:hover { background: var(--clr-surface-2); }
    .item-name { font-family: var(--font-display); font-weight: 600; }
    .item-price { color: var(--clr-text-muted); font-size: 0.85rem; margin-top: 2px; }
    .item-qty { display: flex; align-items: center; gap: 0; border: 1px solid var(--clr-border); border-radius: var(--radius); overflow: hidden; }
    .qty-btn { background: var(--clr-surface-2); color: var(--clr-text); padding: 6px 12px; transition: var(--transition); }
    .qty-btn:hover:not(:disabled) { background: var(--clr-accent); color: #0d0f0e; }
    .qty-btn:disabled { opacity: 0.3; }
    .qty-val { padding: 6px 14px; font-family: var(--font-display); font-weight: 700; font-size: 0.9rem; }
    .item-subtotal { font-family: var(--font-display); font-weight: 700; color: var(--clr-accent); min-width: 80px; text-align: right; }
    .btn-remove { color: var(--clr-text-muted); font-size: 0.85rem; padding: 6px; border-radius: var(--radius); transition: var(--transition); }
    .btn-remove:hover { color: var(--clr-danger); background: rgba(255,77,77,0.1); }
    .summary-title { font-family: var(--font-display); font-size: 1.2rem; font-weight: 700; margin-bottom: 20px; }
    .summary-row { display: flex; justify-content: space-between; padding: 8px 0; color: var(--clr-text-muted); font-size: 0.9rem; }
    .summary-divider { border-top: 1px solid var(--clr-border); margin: 12px 0; }
    .total-row { color: var(--clr-text); font-weight: 600; }
    .total-amount { font-family: var(--font-display); font-size: 1.4rem; font-weight: 800; color: var(--clr-accent); }
    .checkout-btn { width: 100%; justify-content: center; margin-top: 20px; }
    .clear-btn { width: 100%; justify-content: center; margin-top: 8px; }
    @media (max-width: 900px) {
      .cart-layout { grid-template-columns: 1fr; }
      .cart-row { grid-template-columns: 1fr auto auto; }
    }
  `]
})
export class CartComponent implements OnInit {
  items: CartItem[] = [];
  total = 0;
  loading = true;
  checkingOut = false;
  orderError = '';
  orderSuccess = '';

  constructor(
    private cartService: CartService,
    private ordersService: OrdersService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadCart();
  }

  loadCart() {
    this.loading = true;
    this.cartService.getCart().subscribe({
      next: (cart) => {
        this.items = cart.items || [];
        this.calculateTotal();
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  calculateTotal() {
    this.total = this.items.reduce((sum, i) => sum + (i.price_at_add * i.quantity), 0);
  }

  updateQty(item: CartItem, qty: number) {
    if (qty < 1) return;
    this.cartService.updateItem(item.id, qty).subscribe({
      next: () => {
        item.quantity = qty;
        this.calculateTotal();
      }
    });
  }

  removeItem(id: number) {
    this.cartService.removeItem(id).subscribe({
      next: () => {
        this.items = this.items.filter(i => i.id !== id);
        this.calculateTotal();
      }
    });
  }

  clearCart() {
    if (!confirm('¿Vaciar el carrito?')) return;
    this.cartService.deleteCart().subscribe({
      next: () => { this.items = []; this.total = 0; }
    });
  }

  checkout() {
    this.checkingOut = true;
    this.orderError = '';
    const orderItems: OrderItem[] = this.items.map(i => ({
      product_id: i.product_id,
      quantity: i.quantity,
      price: Number(i.price_at_add)
    }));

    this.ordersService.createOrder(orderItems).subscribe({
      next: (order) => {
        this.orderSuccess = `¡Pedido #${order.id} creado! Redirigiendo...`;
        this.cartService.deleteCart().subscribe();
        setTimeout(() => this.router.navigate(['/orders', order.id]), 1800);
      },
      error: (err) => {
        this.orderError = err.error?.message || 'Error al crear pedido';
        this.checkingOut = false;
      }
    });
  }
}
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductsService } from '../../../core/services/products.service';
import { CartService } from '../../../core/services/cart.service';
import { Product } from '../../../shared/models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="loading-center" *ngIf="loading"><div class="spinner"></div></div>

    <div class="detail fade-in" *ngIf="!loading && product">
      <button class="btn btn-ghost btn-sm back-btn" (click)="goBack()">← Volver</button>

      <div class="detail-layout">
        <div class="detail-img-wrap">
          <img *ngIf="product.image_url" [src]="product.image_url" [alt]="product.name" class="detail-img">
          <div class="detail-img-placeholder" *ngIf="!product.image_url">🛍️</div>
        </div>

        <div class="detail-info">
          <p class="detail-category" *ngIf="product.category_id">Categoría {{ product.category_id }}</p>
          <h1 class="detail-name">{{ product.name }}</h1>
          <p class="detail-desc" *ngIf="product.description">{{ product.description }}</p>

          <div class="detail-meta">
            <div class="detail-price">\${{ product.price | number:'1.2-2' }}</div>
            <span class="badge" [class]="product.stock > 5 ? 'badge-green' : product.stock > 0 ? 'badge-yellow' : 'badge-red'">
              {{ product.stock > 0 ? product.stock + ' en stock' : 'Agotado' }}
            </span>
          </div>

          <div class="quantity-row" *ngIf="product.stock > 0">
            <label class="form-label">Cantidad</label>
            <div class="qty-ctrl">
              <button class="qty-btn" (click)="qty = qty > 1 ? qty - 1 : 1">−</button>
              <span class="qty-val">{{ qty }}</span>
              <button class="qty-btn" (click)="qty = qty < product.stock ? qty + 1 : qty">+</button>
            </div>
          </div>

          <div class="alert alert-success" *ngIf="addedMsg">{{ addedMsg }}</div>
          <div class="alert alert-error" *ngIf="errorMsg">{{ errorMsg }}</div>

          <button class="btn btn-primary btn-lg" (click)="addToCart()" [disabled]="product.stock === 0 || adding">
            {{ adding ? '✓ Agregado al carrito' : '+ Agregar al carrito' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .back-btn { margin-bottom: 24px; }
    .detail-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: start; }
    .detail-img-wrap { background: var(--clr-surface); border: 1px solid var(--clr-border); border-radius: var(--radius-lg); height: 360px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .detail-img { width: 100%; height: 100%; object-fit: cover; }
    .detail-img-placeholder { font-size: 6rem; opacity: 0.2; }
    .detail-info { display: flex; flex-direction: column; gap: 16px; }
    .detail-category { font-family: var(--font-display); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--clr-accent); }
    .detail-name { font-family: var(--font-display); font-size: 2rem; font-weight: 800; line-height: 1.1; }
    .detail-desc { color: var(--clr-text-muted); line-height: 1.7; }
    .detail-meta { display: flex; align-items: center; gap: 16px; }
    .detail-price { font-family: var(--font-display); font-size: 2rem; font-weight: 800; color: var(--clr-accent); }
    .quantity-row { display: flex; flex-direction: column; gap: 8px; }
    .qty-ctrl { display: flex; align-items: center; gap: 0; border: 1px solid var(--clr-border); border-radius: var(--radius); overflow: hidden; width: fit-content; }
    .qty-btn { background: var(--clr-surface-2); color: var(--clr-text); padding: 8px 16px; font-size: 1.1rem; transition: var(--transition); }
    .qty-btn:hover { background: var(--clr-accent); color: #0d0f0e; }
    .qty-val { padding: 8px 20px; font-family: var(--font-display); font-weight: 700; }
    @media (max-width: 768px) {
      .detail-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  loading = true;
  qty = 1;
  adding = false;
  addedMsg = '';
  errorMsg = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productsService: ProductsService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.productsService.getProduct(id).subscribe({
      next: (p) => { this.product = p; this.loading = false; },
      error: () => { this.loading = false; this.router.navigate(['/products']); }
    });
  }

  goBack() { this.router.navigate(['/products']); }

  addToCart() {
    if (!this.product) return;
    this.adding = true;
    this.cartService.addItem({
      product_id: this.product.id,
      quantity: this.qty,
      price_at_add: this.product.price
    }).subscribe({
      next: () => {
        this.addedMsg = `${this.qty} unidad(es) agregada(s) al carrito`;
        setTimeout(() => { this.addedMsg = ''; this.adding = false; }, 2000);
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Error al agregar';
        this.adding = false;
      }
    });
  }
}
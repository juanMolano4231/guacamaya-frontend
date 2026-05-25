import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductsService } from '../../../core/services/products.service';
import { CartService } from '../../../core/services/cart.service';
import { Product, Category } from '../../../shared/models';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="fade-in">
      <div class="page-header">
        <h1>Productos</h1>
        <p>{{ filtered.length }} artículos disponibles</p>
      </div>

      <div class="filters">
        <input class="form-input search-input" type="text" placeholder="🔍  Buscar productos..."
          [(ngModel)]="search" (ngModelChange)="applyFilters()">
        <select class="form-input category-select" [(ngModel)]="selectedCategory" (ngModelChange)="applyFilters()">
          <option value="">Todas las categorías</option>
          <option *ngFor="let c of categories" [value]="c.id">{{ c.name }}</option>
        </select>
      </div>

      <div class="loading-center" *ngIf="loading"><div class="spinner"></div></div>

      <div class="empty-state" *ngIf="!loading && filtered.length === 0">
        <div class="icon">📦</div>
        <h3>Sin productos</h3>
        <p>Intenta cambiar los filtros</p>
      </div>

      <div class="grid-3" *ngIf="!loading && filtered.length > 0">
        <div class="product-card" *ngFor="let p of filtered">
          <div class="product-img-wrap">
            <img *ngIf="p.image_url" [src]="p.image_url" [alt]="p.name" class="product-img" onerror="this.style.display='none'">
            <div class="product-img-placeholder" *ngIf="!p.image_url">🛍️</div>
          </div>
          <div class="product-body">
            <p class="product-category" *ngIf="getCategoryName(p.category_id)">{{ getCategoryName(p.category_id) }}</p>
            <a [routerLink]="['/products', p.id]" class="product-name">{{ p.name }}</a>
            <p class="product-desc" *ngIf="p.description">{{ p.description }}</p>
            <div class="product-footer">
              <span class="product-price">\${{ p.price | number:'1.2-2' }}</span>
              <span class="badge" [class]="p.stock > 5 ? 'badge-green' : p.stock > 0 ? 'badge-yellow' : 'badge-red'">
                {{ p.stock > 0 ? p.stock + ' en stock' : 'Agotado' }}
              </span>
            </div>
            <button class="btn btn-primary btn-sm add-btn" (click)="addToCart(p)"
              [disabled]="p.stock === 0 || addingId === p.id">
              {{ addingId === p.id ? '✓ Agregado' : '+ Carrito' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filters { display: flex; gap: 12px; margin-bottom: 28px; }
    .search-input { flex: 1; }
    .category-select { width: 200px; }

    .product-card {
      background: var(--clr-surface);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      transition: var(--transition);
      display: flex;
      flex-direction: column;
    }
    .product-card:hover { border-color: var(--clr-accent); transform: translateY(-2px); }

    .product-img-wrap {
      height: 180px;
      background: var(--clr-surface-2);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .product-img { width: 100%; height: 100%; object-fit: cover; }
    .product-img-placeholder { font-size: 3rem; opacity: 0.3; }

    .product-body { padding: 16px; flex: 1; display: flex; flex-direction: column; gap: 6px; }

    .product-category {
      font-family: var(--font-display);
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--clr-accent);
    }
    .product-name {
      font-family: var(--font-display);
      font-size: 1rem;
      font-weight: 700;
      color: var(--clr-text);
      transition: color var(--transition);
    }
    .product-name:hover { color: var(--clr-accent); }

    .product-desc { font-size: 0.8rem; color: var(--clr-text-muted); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

    .product-footer { display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 10px; }
    .product-price { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--clr-accent); }

    .add-btn { margin-top: 10px; width: 100%; justify-content: center; }

    @media (max-width: 640px) {
      .filters { flex-direction: column; }
      .category-select { width: 100%; }
    }
  `]
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  filtered: Product[] = [];
  search = '';
  selectedCategory = '';
  loading = true;
  addingId: number | null = null;

  constructor(
    private productsService: ProductsService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    this.productsService.getCategories().subscribe(cats => this.categories = cats);
    this.productsService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.filtered = products;
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  applyFilters() {
    this.filtered = this.products.filter(p => {
      const matchSearch = !this.search || p.name.toLowerCase().includes(this.search.toLowerCase());
      const matchCat = !this.selectedCategory || p.category_id === +this.selectedCategory;
      return matchSearch && matchCat;
    });
  }

  getCategoryName(id?: number): string {
    return this.categories.find(c => c.id === id)?.name || '';
  }

  addToCart(product: Product) {
    this.addingId = product.id;
    this.cartService.addItem({
      product_id: product.id,
      quantity: 1,
      price_at_add: product.price
    }).subscribe({
      next: () => setTimeout(() => { this.addingId = null; }, 1200),
      error: () => { this.addingId = null; }
    });
  }
}
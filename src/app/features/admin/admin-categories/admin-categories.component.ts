import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductsService } from '../../../core/services/products.service';
import { Category } from '../../../shared/models';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fade-in">
      <div class="page-header">
        <h1>Categorías</h1>
        <p>Gestiona las categorías de productos</p>
      </div>

      <div class="layout">
        <div class="card create-form">
          <h2 class="section-title">Nueva categoría</h2>
          <div class="alert alert-error" *ngIf="error">{{ error }}</div>
          <div class="alert alert-success" *ngIf="success">{{ success }}</div>
          <div class="form-group">
            <label class="form-label">Nombre</label>
            <input class="form-input" [(ngModel)]="newName" placeholder="Ej: Electrónica">
          </div>
          <div class="form-group">
            <label class="form-label">Descripción</label>
            <input class="form-input" [(ngModel)]="newDesc" placeholder="Descripción opcional">
          </div>
          <button class="btn btn-primary" (click)="create()" [disabled]="!newName || saving">
            {{ saving ? 'Creando...' : 'Crear categoría' }}
          </button>
        </div>

        <div class="card">
          <h2 class="section-title">Categorías existentes</h2>
          <div class="loading-center" *ngIf="loading"><div class="spinner"></div></div>
          <div class="empty-state" *ngIf="!loading && categories.length === 0">
            <div class="icon">🗂️</div>
            <h3>Sin categorías</h3>
          </div>
          <div class="cat-list" *ngIf="!loading && categories.length > 0">
            <div class="cat-row" *ngFor="let c of categories">
              <div>
                <p class="cat-name">{{ c.name }}</p>
                <p class="cat-desc" *ngIf="c.description">{{ c.description }}</p>
              </div>
              <span class="cat-id">#{{ c.id }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .layout { display: grid; grid-template-columns: 360px 1fr; gap: 24px; align-items: start; }
    .section-title { font-family: var(--font-display); font-size: 0.9rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--clr-text-muted); margin-bottom: 20px; }
    .cat-row { display: flex; align-items: center; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid var(--clr-border); }
    .cat-row:last-child { border-bottom: none; }
    .cat-name { font-weight: 600; }
    .cat-desc { color: var(--clr-text-muted); font-size: 0.85rem; margin-top: 2px; }
    .cat-id { font-family: var(--font-display); font-size: 0.8rem; color: var(--clr-accent); }
    @media (max-width: 768px) { .layout { grid-template-columns: 1fr; } }
  `]
})
export class AdminCategoriesComponent implements OnInit {
  categories: Category[] = [];
  loading = true;
  newName = '';
  newDesc = '';
  saving = false;
  error = '';
  success = '';

  constructor(private productsService: ProductsService) {}

  ngOnInit() { this.load(); }

  load() {
    this.productsService.getCategories().subscribe({
      next: c => { this.categories = c; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  create() {
    this.saving = true; this.error = ''; this.success = '';
    this.productsService.createCategory({ name: this.newName, description: this.newDesc }).subscribe({
      next: () => {
        this.success = 'Categoría creada';
        this.newName = ''; this.newDesc = '';
        this.saving = false;
        this.load();
      },
      error: err => { this.error = err.error?.message || 'Error al crear'; this.saving = false; }
    });
  }
}
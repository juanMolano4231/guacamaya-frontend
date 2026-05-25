import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductsService } from '../../../core/services/products.service';
import { Product, Category } from '../../../shared/models';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="fade-in">
      <div class="page-header" style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <h1>Gestión de Productos</h1>
          <p>{{ products.length }} productos en catálogo</p>
        </div>
        <button class="btn btn-primary" (click)="openModal()">+ Nuevo producto</button>
      </div>

      <div class="loading-center" *ngIf="loading"><div class="spinner"></div></div>

      <div class="card" *ngIf="!loading">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of products">
                <td><span class="id-cell">#{{ p.id }}</span></td>
                <td><span class="product-name">{{ p.name }}</span></td>
                <td>{{ getCategoryName(p.category_id) || '—' }}</td>
                <td><span class="price">\${{ p.price | number:'1.2-2' }}</span></td>
                <td><span class="badge" [class]="p.stock > 5 ? 'badge-green' : p.stock > 0 ? 'badge-yellow' : 'badge-red'">{{ p.stock }}</span></td>
                <td>
                  <div class="action-btns">
                    <button class="btn btn-ghost btn-sm" (click)="openModal(p)">Editar</button>
                    <button class="btn btn-danger btn-sm" (click)="delete(p)">Eliminar</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
      <div class="modal card" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h2>{{ editId ? 'Editar' : 'Nuevo' }} Producto</h2>
          <button class="close-btn" (click)="closeModal()">✕</button>
        </div>

        <div class="alert alert-error" *ngIf="formError">{{ formError }}</div>
        <div class="alert alert-success" *ngIf="formSuccess">{{ formSuccess }}</div>

        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="form-group">
            <label class="form-label">Nombre</label>
            <input class="form-input" formControlName="name" placeholder="Nombre del producto">
          </div>
          <div class="form-group">
            <label class="form-label">Descripción</label>
            <textarea class="form-input" formControlName="description" rows="2" placeholder="Descripción"></textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Precio</label>
              <input class="form-input" type="number" step="0.01" formControlName="price" placeholder="0.00">
            </div>
            <div class="form-group">
              <label class="form-label">Stock</label>
              <input class="form-input" type="number" formControlName="stock" placeholder="0">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Categoría</label>
            <select class="form-input" formControlName="category_id">
              <option value="">Sin categoría</option>
              <option *ngFor="let c of categories" [value]="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">URL imagen</label>
            <input class="form-input" formControlName="image_url" placeholder="https://...">
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" (click)="closeModal()">Cancelar</button>
            <button type="submit" class="btn btn-primary" [disabled]="saving">
              {{ saving ? 'Guardando...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .id-cell { font-family: var(--font-display); font-weight: 700; color: var(--clr-accent); }
    .product-name { font-weight: 500; }
    .price { font-family: var(--font-display); font-weight: 600; }
    .action-btns { display: flex; gap: 8px; }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 200; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .modal { width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .modal-header h2 { font-family: var(--font-display); font-size: 1.3rem; font-weight: 700; }
    .close-btn { color: var(--clr-text-muted); font-size: 1rem; padding: 4px 8px; border-radius: var(--radius); transition: var(--transition); }
    .close-btn:hover { color: var(--clr-text); background: var(--clr-surface-2); }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    textarea.form-input { resize: vertical; }
    .modal-footer { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }
  `]
})
export class AdminProductsComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  loading = true;
  showModal = false;
  editId: number | null = null;
  form!: FormGroup;
  saving = false;
  formError = '';
  formSuccess = '';

  constructor(private productsService: ProductsService, private fb: FormBuilder) {}

  ngOnInit() {
    this.productsService.getCategories().subscribe(c => this.categories = c);
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;
    this.productsService.getProducts().subscribe({
      next: (p) => { this.products = p; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  getCategoryName(id?: number): string {
    return this.categories.find(c => c.id === id)?.name || '';
  }

  openModal(product?: Product) {
    this.editId = product?.id || null;
    this.formError = '';
    this.formSuccess = '';
    this.form = this.fb.group({
      name: [product?.name || '', Validators.required],
      description: [product?.description || ''],
      price: [product?.price || 0, [Validators.required, Validators.min(0)]],
      stock: [product?.stock || 0, [Validators.required, Validators.min(0)]],
      category_id: [product?.category_id || ''],
      image_url: [product?.image_url || '']
    });
    this.showModal = true;
  }

  closeModal() { this.showModal = false; }

  save() {
    if (this.form.invalid) return;
    this.saving = true;
    const data = { ...this.form.value };
    if (!data.category_id) delete data.category_id;

    const req = this.editId
      ? this.productsService.updateProduct(this.editId, data)
      : this.productsService.createProduct(data);

    req.subscribe({
      next: () => {
        this.formSuccess = this.editId ? 'Producto actualizado' : 'Producto creado';
        this.saving = false;
        this.loadProducts();
        setTimeout(() => this.closeModal(), 1200);
      },
      error: (err) => {
        this.formError = err.error?.message || 'Error al guardar';
        this.saving = false;
      }
    });
  }

  delete(product: Product) {
    if (!confirm(`¿Eliminar "${product.name}"?`)) return;
    this.productsService.deleteProduct(product.id).subscribe({
      next: () => this.loadProducts(),
      error: (err) => alert(err.error?.message || 'Error al eliminar')
    });
  }
}
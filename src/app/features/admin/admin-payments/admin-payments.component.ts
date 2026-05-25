import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PaymentsService } from '../../../core/services/payments.service';
import { Payment, PaymentStatus } from '../../../shared/models';

@Component({
  selector: 'app-admin-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="fade-in">
      <div class="page-header" style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <h1>Gestión de Pagos</h1>
          <p>{{ payments.length }} pagos registrados</p>
        </div>
      </div>

      <div class="loading-center" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <div class="card" *ngIf="!loading">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Orden</th>
                <th>Monto</th>
                <th>Método</th>
                <th>Estado</th>
                <th>Transacción</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              <tr *ngFor="let p of payments">
                <td>#{{ p.id }}</td>
                <td>#{{ p.order_id }}</td>
                <td>\${{ p.amount | number:'1.2-2' }}</td>
                <td>{{ p.payment_method }}</td>
                <td>
                  <span class="badge"
                        [class]="statusClass(p.status)">
                    {{ p.status }}
                  </span>
                </td>
                <td>{{ p.transaction_id || '—' }}</td>
                <td>
                  <button class="btn btn-ghost btn-sm" (click)="openModal(p)">
                    Cambiar estado
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MODAL -->
    <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
      <div class="modal card" (click)="$event.stopPropagation()">

        <div class="modal-header">
          <h2>Actualizar Pago #{{ editId }}</h2>
          <button class="close-btn" (click)="closeModal()">✕</button>
        </div>

        <div class="alert alert-error" *ngIf="error">{{ error }}</div>
        <div class="alert alert-success" *ngIf="success">{{ success }}</div>

        <form [formGroup]="form" (ngSubmit)="save()">

          <div class="form-group">
            <label class="form-label">Estado</label>
            <select class="form-input" formControlName="status">
              <option value="PENDIENTE">PENDIENTE</option>
              <option value="COMPLETADO">COMPLETADO</option>
              <option value="FALLIDO">FALLIDO</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Transaction ID</label>
            <input class="form-input" formControlName="transaction_id" placeholder="txn_...">
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" (click)="closeModal()">
              Cancelar
            </button>

            <button type="submit" class="btn btn-primary" [disabled]="saving">
              {{ saving ? 'Guardando...' : 'Guardar' }}
            </button>
          </div>

        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.6);
      z-index: 200;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .modal {
      width: 100%;
      max-width: 520px;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .close-btn {
      color: var(--clr-text-muted);
    }

    .badge {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
    }

    .badge-green { background: #1f6f3f; color: white; }
    .badge-yellow { background: #8a6d1f; color: white; }
    .badge-red { background: #7a1f1f; color: white; }
  `]
})
export class AdminPaymentsComponent implements OnInit {
  payments: Payment[] = [];
  loading = true;

  showModal = false;
  editId: number | null = null;

  form!: FormGroup;
  saving = false;

  error = '';
  success = '';

  constructor(
    private paymentsService: PaymentsService,
    private fb: FormBuilder
  ) { }

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.paymentsService.getPayments().subscribe({
      next: (data: Payment[]) => {
        this.payments = data;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }


  openModal(payment: Payment) {
    this.editId = payment.id;
    this.error = '';
    this.success = '';

    this.form = this.fb.group({
      status: [payment.status, Validators.required],
      transaction_id: [payment.transaction_id || '']
    });

    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  save() {
    if (!this.editId || this.form.invalid) return;

    this.saving = true;

    this.paymentsService.updatePayment(this.editId, this.form.value).subscribe({
      next: () => {
        this.success = 'Pago actualizado';
        this.saving = false;
        this.load();
        setTimeout(() => this.closeModal(), 1000);
      },
      error: (err) => {
        this.error = err.error?.message || 'Error al actualizar';
        this.saving = false;
      }
    });
  }

  statusClass(status: PaymentStatus) {
    if (status === 'COMPLETADO') return 'badge-green';
    if (status === 'PENDIENTE') return 'badge-yellow';
    return 'badge-red';
  }


}
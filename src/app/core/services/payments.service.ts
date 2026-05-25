import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Payment, CreatePaymentRequest, UpdatePaymentRequest } from '../../shared/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PaymentsService {
  private readonly BASE = `${environment.gatewayUrl}/api`;

  constructor(private http: HttpClient) { }

  createPayment(data: CreatePaymentRequest): Observable<Payment> {
    return this.http.post<Payment>(`${this.BASE}/payments`, data, { withCredentials: true });
  }

  getPayment(id: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.BASE}/payments/${id}`, { withCredentials: true });
  }

  updatePayment(id: number, data: UpdatePaymentRequest): Observable<Payment> {
    return this.http.patch<Payment>(`${this.BASE}/payments/${id}`, data, { withCredentials: true });
  }

  getPaymentsByOrder(orderId: number): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.BASE}/orders/${orderId}/payments`, { withCredentials: true });
  }

  getPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.BASE}/payments`, { withCredentials: true });
  }
}
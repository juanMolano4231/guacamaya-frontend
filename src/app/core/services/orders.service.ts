import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order, OrderItem, OrderStatus } from '../../shared/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly BASE = `${environment.gatewayUrl}/orders`;

  constructor(private http: HttpClient) {}

  createOrder(items: OrderItem[]): Observable<Order> {
    return this.http.post<Order>(this.BASE, { items }, { withCredentials: true });
  }

  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.BASE, { withCredentials: true });
  }

  getOrder(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.BASE}/${id}`, { withCredentials: true });
  }

  updateOrderStatus(id: number, status: OrderStatus): Observable<Order> {
    return this.http.put<Order>(`${this.BASE}/${id}/status`, { status }, { withCredentials: true });
  }
}
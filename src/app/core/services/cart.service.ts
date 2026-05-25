import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Cart, CartItem, CartTotal } from '../../shared/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly BASE = `${environment.gatewayUrl}/cart`;

  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable();

  constructor(private http: HttpClient) {}

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(this.BASE, { withCredentials: true }).pipe(
      tap(cart => this.cartCountSubject.next(cart.items?.length || 0))
    );
  }

  addItem(item: { product_id: number; quantity: number; price_at_add: number }): Observable<CartItem> {
    return this.http.post<CartItem>(`${this.BASE}/items`, item, { withCredentials: true }).pipe(
      tap(() => this.cartCountSubject.next(this.cartCountSubject.value + 1))
    );
  }

  updateItem(itemId: number, quantity: number): Observable<CartItem> {
    return this.http.put<CartItem>(`${this.BASE}/items/${itemId}`, { quantity }, { withCredentials: true });
  }

  removeItem(itemId: number): Observable<any> {
    return this.http.delete(`${this.BASE}/items/${itemId}`, { withCredentials: true }).pipe(
      tap(() => {
        const current = this.cartCountSubject.value;
        this.cartCountSubject.next(Math.max(0, current - 1));
      })
    );
  }

  getTotal(): Observable<CartTotal> {
    return this.http.get<CartTotal>(`${this.BASE}/total`, { withCredentials: true });
  }

  deleteCart(): Observable<any> {
    return this.http.delete(this.BASE, { withCredentials: true }).pipe(
      tap(() => this.cartCountSubject.next(0))
    );
  }

  // Admin
  getAllCarts(): Observable<Cart[]> {
    return this.http.get<Cart[]>(`${environment.gatewayUrl}/admin/carts`, { withCredentials: true });
  }

  adminDeleteCart(cartId: number): Observable<any> {
    return this.http.delete(`${environment.gatewayUrl}/admin/carts/${cartId}`, { withCredentials: true });
  }

  refreshCount() {
    this.getCart().subscribe({ error: () => {} });
  }
}
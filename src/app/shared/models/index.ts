// Auth
export interface User {
  id?: number;
  username: string;
  email?: string;
  role: 'USER' | 'ADMIN';
  token?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token?: string;
  username?: string;
  role?: string;
  message?: string;
}

// Products
export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category_id?: number;
  category?: Category;
  image_url?: string;
}

// Cart
export interface CartItem {
  id: number;
  product_id: number;
  product_name?: string;
  quantity: number;
  price_at_add: number;
}

export interface Cart {
  id: number;
  user_id?: number;
  items: CartItem[];
  total?: number;
}

export interface CartTotal {
  total: number;
  items_count?: number;
}

// Orders
export type OrderStatus = 'PENDIENTE' | 'PAGADO' | 'ENVIADO' | 'COMPLETADO' | 'CANCELADO';

export interface OrderItem {
  product_id: number;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  user_id?: number;
  status: OrderStatus;
  items: OrderItem[];
  total?: number;
  created_at?: string;
}

// Payments
export type PaymentStatus = 'PENDIENTE' | 'COMPLETADO' | 'FALLIDO' | 'REEMBOLSADO';
export type PaymentMethod = 'credit_card' | 'debit_card' | 'bank_transfer' | 'cash';

export interface Payment {
  id: number;
  order_id: number;
  amount: number;
  payment_method: PaymentMethod;
  status: PaymentStatus;
  transaction_id?: string;
  created_at?: string;
}

export interface CreatePaymentRequest {
  order_id: number;
  amount: number;
  payment_method: PaymentMethod;
}

export interface UpdatePaymentRequest {
  status: PaymentStatus;
  transaction_id?: string;
}
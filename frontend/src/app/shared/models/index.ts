export interface ApiResponse<T> {
  cod_retorno : number;
  mensagem: string | null;
  data: T | null;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stockQuantity: number;
  isActive: boolean;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  document: string;
  createdAt: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface OrderItem {
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export enum OrderStatus {
  Created = 0,
  Paid = 1,
  Cancelled = 2
}

export interface PaginationRequest {
  page: number;
  pageSize: number;
  searchTerm: string;
  sortBy?: string; 
  sortDirection?: 'asc' | 'desc';
};

export interface PaginatedResponse<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}
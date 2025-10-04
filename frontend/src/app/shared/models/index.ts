export interface ApiResponse<T> {
  codRetorno : number;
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
  totalAmount: number;
  status: 'CREATED' | 'PAID' | 'CANCELLED';
  createdAt: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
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
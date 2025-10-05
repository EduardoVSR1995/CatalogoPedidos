import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, PaginatedResponse, PaginationRequest, Product } from '../models';
import { CommonService } from './Commo.service';

@Injectable({
  providedIn: 'root'
})
export class ProductService extends CommonService {
  constructor(http: HttpClient) {
    super(http);
    this.apiUrl += 'products';
  }
  
  create(product: Omit<Product, 'id' | 'createdAt' | 'isActive'>): Observable<ApiResponse<Product>> {
    return this.http.post<ApiResponse<Product>>(this.apiUrl, product);
  }

  update(id: string, product: Omit<Product, 'createdAt' | 'isActive'>): Observable<ApiResponse<Product>> {
    return this.http.put<ApiResponse<Product>>(`${this.apiUrl}/${id}`, { ...product, id });
  }

  getAll(): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(this.apiUrl);
  }

  getPaged(request: PaginationRequest): Observable<ApiResponse<PaginatedResponse<Product>>> {
    return this.http.get<ApiResponse<PaginatedResponse<Product>>>(`${this.apiUrl}?${this.toQueryString(request)}`);
  }
}
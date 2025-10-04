import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, PaginatedResponse, Product, ProductRequest } from '../models';
import { environment } from '../../../environments/environment';
import { CommonService } from './Commo.service';

@Injectable({
  providedIn: 'root'
})
export class ProductService extends CommonService {
  constructor(http: HttpClient) {
    super(http);
  }
  
  create(product: Omit<Product, 'id' | 'createdAt' | 'isActive'>): Observable<ApiResponse<Product>> {
    return this.http.post<ApiResponse<Product>>(this.apiUrl, product);
  }

  getAll(): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(this.apiUrl);
  }

  getPaged(request: ProductRequest): Observable<ApiResponse<PaginatedResponse<Product>>> {
    return this.http.get<ApiResponse<PaginatedResponse<Product>>>(`${this.apiUrl}?${this.toQueryString(request)}`);
  }
}
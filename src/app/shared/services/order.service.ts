import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Order, OrderItem } from '../models';
import { environment } from '../../../environments/environment';
import { v4 as uuidv4 } from 'uuid';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = `${environment.apiUrl}/api/orders`;

  constructor(private http: HttpClient) {}

  create(order: Omit<Order, 'id' | 'createdAt' | 'status' | 'totalAmount' | 'items'> & {
                  items: Array<Omit<OrderItem, 'id' | 'lineTotal' | 'productName' | 'unitPrice'>>
              }): Observable<ApiResponse<Order>> {
    
    const idempotencyKey = uuidv4();
    const headers = new HttpHeaders().set('Idempotency-Key', idempotencyKey);
    
    return this.http.post<ApiResponse<Order>>(this.apiUrl, order, { headers });
  }

  getAll(): Observable<ApiResponse<Order[]>> {
    return this.http.get<ApiResponse<Order[]>>(this.apiUrl);
  }
}
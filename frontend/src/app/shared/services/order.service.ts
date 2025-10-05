import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Order, OrderItem, OrderStatus, PaginatedResponse, PaginationRequest } from '../models';
import { environment } from '../../../environments/environment';
import { v4 as uuidv4 } from 'uuid';
import { CommonService } from './Commo.service';

@Injectable({
  providedIn: 'root'
})
export class OrderService extends CommonService {

  constructor(http: HttpClient) {
    super(http)
    this.apiUrl += 'orders';
  }

  create(order:  Omit<Order, 'customerName' | 'total' | 'id' | 'createdAt' | 'status' | 'totalAmount' | 'items'> & {
                items: Array<Omit<OrderItem, 'lineTotal' | 'productName' | 'unitPrice' | 'total' | 'productSku'>>
            }): Observable<ApiResponse<Order>> {
    
    const idempotencyKey = uuidv4();

    const headers = new HttpHeaders().set('Idempotency-Key', idempotencyKey);
    
    return this.http.post<ApiResponse<Order>>(this.apiUrl, order, { headers });
  }

  getPaged(request: PaginationRequest): Observable<ApiResponse<PaginatedResponse<Order>>> {
    return this.http.get<ApiResponse<PaginatedResponse<Order>>>(`${this.apiUrl}?${this.toQueryString(request)}`);
  }

  updateStatus(orderId: string, newStatus: OrderStatus): Observable<ApiResponse<object>> {
    return this.http.put<ApiResponse<PaginatedResponse<Order>>>(this.apiUrl, {id: orderId, status: newStatus});
  }

}
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Customer, PaginatedResponse, PaginationRequest } from '../models';
import { environment } from '../../../environments/environment';
import { CommonService } from './Commo.service';

@Injectable({
  providedIn: 'root'
})
export class CustomerService extends CommonService {

  constructor(http: HttpClient) {
    super(http);
    this.apiUrl += 'customers';
  }

  create(customer: Omit<Customer, 'id' | 'createdAt'>): Observable<ApiResponse<Customer>> {
    return this.http.post<ApiResponse<Customer>>(this.apiUrl, customer);
  }

  update(id: string, customer: Omit<Customer, 'createdAt'>): Observable<ApiResponse<Customer>> {
    return this.http.put<ApiResponse<Customer>>(`${this.apiUrl}/${id}`, { ...customer, id });
  }

  getAll(): Observable<ApiResponse<Customer[]>> {
    return this.http.get<ApiResponse<Customer[]>>(this.apiUrl);
  }
  
  getPaged(request: PaginationRequest): Observable<ApiResponse<PaginatedResponse<Customer>>> {
      return this.http.get<ApiResponse<PaginatedResponse<Customer>>>(`${this.apiUrl}?${this.toQueryString(request)}`);
  }
}
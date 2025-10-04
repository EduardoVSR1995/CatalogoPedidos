import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "../../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class CommonService {
    protected apiUrl = `${environment.apiUrl}/api/products`;

    constructor(protected http: HttpClient) {}
    
    protected toQueryString(obj: Record<string, any>): string {
    return Object.entries(obj)
        .filter(([_, value]) => value !== undefined && value !== null && value !== '') // remove valores vazios
        .map(
        ([key, value]) =>
            encodeURIComponent(key) + '=' + encodeURIComponent(value)
        )
        .join('&');
    }
} 

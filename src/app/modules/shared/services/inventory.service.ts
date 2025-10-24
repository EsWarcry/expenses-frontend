import { Injectable } from '@angular/core';
import { ApiResponse } from '../../models/api-response.model';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

const base_url = "http://localhost:8080/api/v1";

@Injectable({
  providedIn: 'root'
})



export class InventoryService {

  constructor(private http: HttpClient) { }

  queryInventory(data: any[]): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${base_url}/inventory/query`, data);
  }

  exportToExcel(data: any[]): Observable<Blob> {
    return this.http.post(`${base_url}/inventory/export`, data, { responseType: 'blob' });
  }
}

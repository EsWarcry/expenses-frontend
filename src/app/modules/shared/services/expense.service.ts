import { HttpClient } from "@angular/common/http";
import { KeycloakService } from 'keycloak-angular';
import { Injectable } from "@angular/core";
import { map, Observable } from "rxjs";
import { Expense } from "../../models/expense.model";
import { ApiResponse } from "../../models/api-response.model";

const base_url = "http://localhost:8080/api/v1";

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {

  constructor(private http: HttpClient, private keycloakService: KeycloakService) { }

  getExpensesByKeycloak(): Observable<ApiResponse<Expense[]>> {
    const keycloakId = this.keycloakService.getKeycloakInstance().tokenParsed?.sub;
    const endpoint = `${base_url}/expenses/user/keycloak/${keycloakId}`;
    return this.http.get<ApiResponse<Expense[]>>(endpoint);
  }

  getExpensesByUserAndMonth(month: number): Observable<ApiResponse<Expense[]>> {
    const keycloakId = this.keycloakService.getKeycloakInstance().tokenParsed?.sub;
    const endpoint = `${base_url}/expenses/user/keycloak/${keycloakId}/month/${month}`;
    return this.http.get<ApiResponse<Expense[]>>(endpoint);
  }

  getExpesesByDateRange(keycloakId: string, startDate: Date, endDate: Date): Observable<ApiResponse<Expense[]>>{
    const formatDate = (date: Date) => date.toLocaleDateString('en-CA');
    const start = formatDate(startDate);
    const end = formatDate(endDate);
    const endpoint =  `${base_url}/expenses/user/keycloak/${keycloakId}/range?startDate=${start}&endDate=${end}`;
    return this.http.get<ApiResponse<Expense[]>>(endpoint);
  }

  createExpense(expense: Expense, file?: File): Observable<ApiResponse<Expense>> {
    const formData = new FormData();
    formData.append('expense', new Blob([JSON.stringify(expense)], { type: 'application/json' }));
    if (file) {
      formData.append('file', file);
    }

    return this.http.post<ApiResponse<Expense>>(`${base_url}/expenses`, formData);
  }

  uploadImage(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(`${base_url}/expenses/upload`, formData, { responseType: 'text' });
  }

  exportToExcel(expenses: any[]): Observable<Blob> {
    const url = `${base_url}/expenses/export/excel`;
    return this.http.post(url, expenses, { responseType: 'blob' });
  }

  
}


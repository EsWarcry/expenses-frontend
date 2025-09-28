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
}
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

const base_url = "http://localhost:8080/api/v1";
@Injectable({
  providedIn: 'root'
})
export class ExpenseTypeService {

  constructor(private http: HttpClient) { }

  getExpenseTypes() {

    const endpoint = `${base_url}/expense-types`;
    return this.http.get(endpoint);
  }

  createExpenseType(body: any) {
    const endpoint = `${base_url}/expense-types`;
    return this.http.post(endpoint, body);
  }

  updateExpenseType(body: any, id: number){
    const endpoint = `${base_url}/expense-types/${id}`;
    return this.http.put(endpoint, body);
  }
  getExpenseTypeById(id: number){
    const endpoint = `${base_url}/expense-types/${id}`;
    return this.http.get(endpoint);
  }

  getExpenseTypeByName(name: string){
      const endpoint = `${base_url}/expense-types/searchExpenseType?name=${name}`;
      return this.http.get(endpoint);
  }
}
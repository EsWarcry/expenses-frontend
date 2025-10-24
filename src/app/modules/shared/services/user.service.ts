import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '../../models/api-response.model';
import { User } from '../../models/user.model';


const base_url = "http://localhost:8080/api/v1";
@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(private http: HttpClient) { }

  getUsers() {

    const endpoint = `${base_url}/users`;
    return this.http.get(endpoint);
  }

  registerUser(body: any) {
    const endpoint = `${base_url}/user`;
    return this.http.post(endpoint, body);
  }


  updateUser(body: any, id: number) {
    const endpoint = `${base_url}/user/${id}`;
    return this.http.put(endpoint, body);
  }

  searchUsers(keyword: string) {
    const endpoint = `${base_url}/users/search?keyword=${keyword}`;
    return this.http.get(endpoint);
  }

  getUserByKeycloakId(keycloakId: string): Observable<ApiResponse<User>>{
    const endpoint = `${base_url}/users/keycloak/${keycloakId}`;
    return this.http.get<ApiResponse<User>>(endpoint);

  }

  getRolesUser(){
    const endpoint = `${base_url}/users/keycloak/roles`;
    return this.http.get(endpoint);
  }
}

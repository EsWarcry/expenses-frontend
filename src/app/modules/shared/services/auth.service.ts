import { Injectable } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private keycloakService: KeycloakService) { }

  getUserRoles(): string[]{
    const allRoles = this.keycloakService.getUserRoles();
    const appRoles = allRoles.filter(role => 
      ['ADMIN', 'USER'].includes(role)
    );
    //console.log('Roles de usuario filtrados:', appRoles);
    return appRoles;
  }

  hasRole(role: string): boolean{
    return this.keycloakService.getUserRoles().includes(role);
  }

  getUserName(): string{
    const profile = this.keycloakService.getKeycloakInstance().profile;
    return profile?.username || '';

  }

  logout(): void{
    this.keycloakService.logout(window.location.origin);
  }
}

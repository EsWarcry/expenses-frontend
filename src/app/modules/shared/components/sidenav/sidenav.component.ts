import { Component, inject, OnInit } from '@angular/core';
import { MaterialModule } from '../../material.module';
import { RouterModule } from '@angular/router';
import { MediaMatcher } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from '../../../dashboard/pages/dashboard.component';
import { HttpClientModule } from '@angular/common/http';
import { KeycloakService } from 'keycloak-angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sidenav',
  standalone: true,
  imports: [MaterialModule, RouterModule, CommonModule, HttpClientModule],
  templateUrl: './sidenav.component.html',
  styleUrl: './sidenav.component.css'
})
export class SidenavComponent implements OnInit{

  userName: string = '';

  mobileQuery: MediaQueryList;

  private keycloakService = inject(KeycloakService);
  private authService = inject(AuthService);

  filterdMenu: any[] = [];

  menuNav = [
    {name: "Home", route: "home", icon: "home", roles: ['ADMIN'] },
    {name: "Usuario", route: "user", icon: "person", roles: ['ADMIN']  },
    {name: "Tipo Gasto", route: "expense-type", icon: "receipt_long", roles: ['ADMIN'] },
    {name: "Gasto", route: "expense", icon: "trending_down", roles: ['ADMIN', 'USER'] },
    {name: "Inventario", route: "inventory", icon: "inventory_2", roles: ['ADMIN', 'USER'] }

  ]

  constructor(media: MediaMatcher){
    this.mobileQuery = media.matchMedia('max-width: 600px');
  }

  
  async ngOnInit() {

    try {
      const profile = await this.keycloakService.loadUserProfile();
      const fullName = `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim();
      this.userName = fullName !== '' ? fullName : (profile.username ?? '');
    } catch (error) {
      console.error("Error cargando el perfil del usuario:", error);
    }
    const userRoles = this.authService.getUserRoles();
    this.filterdMenu = this.menuNav.filter(menuItem => 
      menuItem.roles.some(role => userRoles.includes(role))
    );
  }

  logout(){
    this.keycloakService.logout();
  }

}

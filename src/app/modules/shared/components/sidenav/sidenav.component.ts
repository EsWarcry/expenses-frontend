import { Component, inject, OnInit } from '@angular/core';
import { MaterialModule } from '../../material.module';
import { RouterModule } from '@angular/router';
import { MediaMatcher } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from '../../../dashboard/pages/dashboard.component';
import { HttpClientModule } from '@angular/common/http';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-sidenav',
  standalone: true,
  imports: [MaterialModule, RouterModule, CommonModule, HttpClientModule],
  templateUrl: './sidenav.component.html',
  styleUrl: './sidenav.component.css'
})
export class SidenavComponent implements OnInit{

  mobileQuery: MediaQueryList;

  private keycloakService = inject(KeycloakService);

  menuNav = [
    {name: "Home", route: "home", icon: "home" },
    {name: "Usuario", route: "user", icon: "person" },
    {name: "Tipo Gasto", route: "expense-type", icon: "person" },
    {name: "Gasto", route: "expense", icon: "money" },

  ]

  constructor(media: MediaMatcher){
    this.mobileQuery = media.matchMedia('max-width: 600px');
  }
  ngOnInit(): void {
    
  }

  logout(){
    this.keycloakService.logout();
  }

}

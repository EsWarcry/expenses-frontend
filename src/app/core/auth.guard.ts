import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { KeycloakAuthGuard, KeycloakService } from 'keycloak-angular';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard extends KeycloakAuthGuard {
  constructor(protected override router: Router, protected keycloakService: KeycloakService) {
    super(router, keycloakService);
  }

  async isAccessAllowed(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
    // 1️⃣ Si el usuario no está autenticado, lo redirigimos al login
    if (!this.authenticated) {
      await this.keycloakService.login({
        redirectUri: window.location.origin + state.url
      });
      return false;
    }

    // 2️⃣ Si no hay roles definidos, se permite el acceso
    const requiredRoles = route.data['roles'];
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // 3️⃣ Verificamos si el usuario tiene alguno de los roles requeridos
    const userRoles = this.roles || [];
    const hasRole = requiredRoles.some((role: string) => userRoles.includes(role));

    if (!hasRole) {
      console.warn(`Acceso denegado: se requieren roles [${requiredRoles.join(', ')}], usuario tiene [${userRoles.join(', ')}]`);
      this.router.navigate(['/home']); // Redirige a home o página de error, (pendiente crear pagina error.)
      return false;
    }

    return true;
  }
}


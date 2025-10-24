import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { NgModule } from '@angular/core';
import { UserComponent } from '../user/user/user.component';
import { ExpenseTypeComponent } from '../expense/expense-type/expense-type.component';
import { ExpenseComponent } from '../expense/expense/expense.component';
import { InventoryComponent } from '../inventory/inventory.component';
import { AuthGuard } from '../../core/auth.guard';

export const childRoutes: Routes = [
    
    { path: '',  redirectTo: 'home', pathMatch: 'full' },
    { path: 'home', component: HomeComponent },
    { path: 'user', component: UserComponent, canActivate: [AuthGuard], data: {roles: ['ADMIN']}},
    { path: 'expense-type', component: ExpenseTypeComponent, canActivate: [AuthGuard], data: {roles: ['ADMIN']} },
    { path: 'expense', component: ExpenseComponent, canActivate: [AuthGuard], data: {roles: ['ADMIN', 'USER']} },
    { path: 'inventory', component: InventoryComponent, canActivate: [AuthGuard], data: {roles: ['ADMIN', 'USER']} }
    
] 
@NgModule({
    imports: [RouterModule.forChild(childRoutes)],
    exports: [RouterModule],
})
export class RouterChildModule { }

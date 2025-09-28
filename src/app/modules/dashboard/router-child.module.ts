import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { NgModule } from '@angular/core';
import { UserComponent } from '../user/user/user.component';
import { ExpenseTypeComponent } from '../expense/expense-type/expense-type.component';
import { ExpenseComponent } from '../expense/expense/expense.component';

export const childRoutes: Routes = [
    
    { path: '',  redirectTo: 'home', pathMatch: 'full' },
    { path: 'home', component: HomeComponent },
    { path: 'user', component: UserComponent },
    { path: 'expense-type', component: ExpenseTypeComponent },
    { path: 'expense', component: ExpenseComponent }
    
] 
@NgModule({
    imports: [RouterModule.forChild(childRoutes)],
    exports: [RouterModule],
})
export class RouterChildModule { }

import { Component, inject, OnInit } from '@angular/core';
import { MaterialModule } from '../../shared/material.module';
import { MatTableDataSource } from '@angular/material/table';
import { CommonModule } from '@angular/common';
import { ExpenseService } from '../../shared/services/expense.service';
import { Expense } from '../../models/expense.model';
import { retry, take } from 'rxjs';
import { ExpenseTypeService } from '../../shared/services/expense-type.service';
import { MatDialog } from '@angular/material/dialog';
import { NewExpenseComponent } from '../new-expense/new-expense.component';
import { MatSnackBar, MatSnackBarRef, SimpleSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-expense',
  standalone: true,
  imports: [MaterialModule, CommonModule],
  templateUrl: './expense.component.html',
  styleUrl: './expense.component.css'
})
export class ExpenseComponent implements OnInit{

  public dataSource = new MatTableDataSource<Expense>();
  public expenseService = inject(ExpenseService);
  public expenseTypeService = inject(ExpenseTypeService);
  public expenseTypeFind = '';
  public dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  expenses: Expense[] = [];


  displayedColumns: string[] = ['id','expenseTypeName', 'mileage', 'expenseDate', 'amount'];

  public loading = false;
  public errorMessage = '';

  public paginator: any;

  

  ngOnInit(): void {
    this.getExpensesByKeycloakId();
  }

  getExpensesByKeycloakId(){
    this.loading = true;
    this.expenseService.getExpensesByKeycloak()
      .pipe(take(1))
      .subscribe({
        next: (data: any) => {
          console.log('Expenses: ', data);
          this.processExpenseResponse(data);
          this.loading = false;
        },
        error: (error) => {
          console.log('Error', error);
          this.errorMessage = 'Error al cargar gastos';
          this.loading = false;
        }
      })
  }

  processExpenseResponse(resp: any){
    if(resp.status == "success" && resp.data){
      this.dataSource = new MatTableDataSource<Expense>(resp.data);
      this.dataSource.paginator = this.paginator;
    } else {
      console.warn('La respuesta de la API, no contiene datos válidos.');
      this.dataSource = new MatTableDataSource<Expense>([]);
    }
  }

  openExpenseDialog(){
    const dialogRef = this.dialog.open(NewExpenseComponent, {
      width: '450px',
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if(result == 1){
        this.openSnackBar("Gasto registrado con éxito", "éxito");
        this.getExpensesByKeycloakId();
      } else if(result == 2) {
        this.openSnackBar("Se produjo un error al registrar gasto", "Error");
      }
    })
  }

  openSnackBar(message: string, action: string): MatSnackBarRef<SimpleSnackBar>{
      return this.snackBar.open(message, action, {
        duration:2000
      });
    }

  edit(id: number, name: string, mileage: number, expenseDate: Date, amount: number){

  }
}

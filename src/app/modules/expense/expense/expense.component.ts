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
import { KeycloakService } from 'keycloak-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-expense',
  standalone: true,
  imports: [MaterialModule, CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './expense.component.html',
  styleUrl: './expense.component.css'
})
export class ExpenseComponent implements OnInit {

  public dataSource = new MatTableDataSource<Expense>();
  public expenseService = inject(ExpenseService);
  public expenseTypeService = inject(ExpenseTypeService);
  public keycloakService = inject(KeycloakService);
  public expenseTypeFind = '';
  public dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  public totalAmount = 0;
  selectedMonth: number | null = null;

  expenses: Expense[] = [];


  displayedColumns: string[] = ['id', 'expenseTypeName', 'expenseDate', 'amount', 'description'];

  public loading = false;
  public errorMessage = '';

  public paginator: any;



  ngOnInit(): void {
    this.getExpensesByKeycloakId();
  }

  getExpensesByKeycloakId() {
    this.loading = true;
    this.expenseService.getExpensesByKeycloak()
      .pipe(take(1))
      .subscribe({
        next: (data: any) => {
          console.log('Expenses: ', data);
          this.processExpenseResponse(data);
          this.expenses = data.data.expenses;
          this.loading = false;
        },
        error: (error) => {
          console.log('Error', error);
          this.errorMessage = 'Error al cargar gastos';
          this.loading = false;
        }
      })
  }

  processExpenseResponse(resp: any) {
    if (resp.status == "success" && resp.data) {
      this.dataSource = new MatTableDataSource<Expense>(resp.data.expenses);
      this.totalAmount = resp.data.totalAmount;
      //this.dataSource.paginator = this.paginator;
    } else {
      console.warn('La respuesta de la API, no contiene datos válidos.');
      this.dataSource = new MatTableDataSource<Expense>([]);
    }
  }

  openExpenseDialog() {
    const dialogRef = this.dialog.open(NewExpenseComponent, {
      width: '450px',
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result == 1) {
        this.openSnackBar("Gasto registrado con éxito", "éxito");
        this.getExpensesByKeycloakId();
      } else if (result == 2) {
        this.openSnackBar("Se produjo un error al registrar gasto", "Error");
      }
    })
  }

  openSnackBar(message: string, action: string): MatSnackBarRef<SimpleSnackBar> {
    return this.snackBar.open(message, action, {
      duration: 2000
    });
  }

  edit(id: number, name: string, mileage: number, expenseDate: Date, amount: number) {

  }

  applyMonthFilter(month: number) {

    this.expenseService.getExpensesByUserAndMonth(month).pipe(take(1)).subscribe({
      next: (resp: any) => {
        if (resp.status === "success" && resp.data) {
          this.dataSource = new MatTableDataSource<Expense>(resp.data.expenses);
          this.totalAmount = resp.data.totalAmount;
          this.selectedMonth = month;
          console.log("la data es " + resp.data);
        }
      },
      error: (err) => console.error("Error al cargar gastos por mes")
    });
  }

  exportToExcel() {

    const expenses = this.dataSource.data;
    const keycloakId = this.keycloakService.getKeycloakInstance().tokenParsed?.sub;
    const selectedMonth = this.selectedMonth;

    if (!selectedMonth) {
      alert('Por favor selecciona un mes primero');
      return;
    }
    if (!keycloakId) {
      console.error('No se pudo obtener el Keycloak ID');
      return;
    }

    this.expenseService.exportToExcel(expenses).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `gastos_${selectedMonth}.xlsx`;
        a.click();
        window.URL.revokeObjectURL(url);

      },
      error: (err) => {
        console.error('Error al exportar a Excel:', err);
        alert('No se pudo exportar el archivo');
      }
    })
  }

  filterMode: 'month' | 'range' = 'month';
  startDate: Date | null = null;
  endDate: Date | null = null;

  filterByDateRange(){
    if (!this.startDate || !this.endDate) {
      alert('Por favor selecciona ambas fechas');
      return;
    }

    const keycloakId = this.keycloakService.getKeycloakInstance().tokenParsed?.sub;
    this.expenseService.getExpesesByDateRange(keycloakId!, this.startDate, this.endDate)
      .pipe(take(1))
      .subscribe({
        next: (resp: any) => {
          if(resp.status === 'success' && resp.data){
            this.dataSource = new MatTableDataSource(resp.data.expenses);
            this.totalAmount = resp.data.totalAmount;
          }
        },
        error: (err) => console.error('Error buscando por rango', err)
      });

  }
  months = [
    { value: 1, label: 'Enero' },
    { value: 2, label: 'Febrero' },
    { value: 3, label: 'Marzo' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Mayo' },
    { value: 6, label: 'Junio' },
    { value: 7, label: 'Julio' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Septiembre' },
    { value: 10, label: 'Octubre' },
    { value: 11, label: 'Noviembre' },
    { value: 12, label: 'Diciembre' }
  ]
}

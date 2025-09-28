import { Component, inject, OnInit } from '@angular/core';
import { MaterialModule } from '../../shared/material.module';
import { MatTableDataSource } from '@angular/material/table';
import { ExpenseTypeService } from '../../shared/services/expense-type.service';
import { retry, take } from 'rxjs';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { NewExpenseTypeComponent } from '../new-expense-type/new-expense-type.component';
import { MatSnackBar, MatSnackBarRef, SimpleSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-expense-type',
  standalone: true,
  imports: [MaterialModule, CommonModule, HttpClientModule],
  templateUrl: './expense-type.component.html',
  styleUrl: './expense-type.component.css'
})
export class ExpenseTypeComponent implements OnInit{

  public expenseTypeService = inject(ExpenseTypeService);

  public dataSource = new MatTableDataSource<ExpenseElement>();
  public loading = false;
  public errorMessage = '';

  public dialog = inject(MatDialog);
  public snackBar = inject(MatSnackBar);

  displayedColumns: string[] = ['id', 'name', 'actions'];

  ngOnInit(): void {
    this.getExpenseType();
  }

  getExpenseType(){
    this.loading = true;
    this.expenseTypeService.getExpenseTypes()
      .pipe(take(1))
        .subscribe({
          next: (data: any) => {
            console.log("ExpenseTypes; ", data);
            this.processExpenseTypesResponse(data);
            this.loading = false;
          },
          error: (error) => {
            console.log("Error", error);
            this.errorMessage = 'Error al cargar tipo de gastos';
            this.loading = false;
          }
        })
  }

  processExpenseTypesResponse(resp: any){
    if(resp.status == "success" && resp.data){
      this.dataSource = new MatTableDataSource<ExpenseElement>(resp.data);
    } else {
      console.warn('La respuesta de la API, no contiene datos válidos.');
      this.dataSource = new MatTableDataSource<ExpenseElement>([]);
    }
  }

  edit(id: number, name: string){
    const dialogRef = this.dialog.open(NewExpenseTypeComponent,{
      width:'400px',
      data: {id:id, name:name}
    });

    dialogRef.afterClosed().subscribe((result: any) =>{
      if(result == 1){
        this.openSnackBar("Tipo de gasto actualizado", "Exito!");
        this.getExpenseType();
      } else if(result == 2){
        this.openSnackBar("Ocurrió un error al actualizar tipo de gasto", "Error!");
      }
    });
  }

  openExpenseTypeDialog(){
    const dialogRef = this.dialog.open(NewExpenseTypeComponent, {
      width: '450px',
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if(result == 1){
        this.openSnackBar("Tipo de gasto registrado","éxito");
        this.getExpenseType();
      } else if(result == 2) {
        this.openSnackBar("Se produjo un error, al registrar tipo de gasto", "error");
      }
    })
  }

  openSnackBar(message: string, action: string): MatSnackBarRef<SimpleSnackBar>{
    return this.snackBar.open(message, action, {
      duration:2000
    });
  }

  searchByName(name: string){
    if(name.length === 0){
      return this.getExpenseType();
    }

    this.expenseTypeService.getExpenseTypeByName(name)
      .subscribe((resp: any) => {
        this.processExpenseTypesResponse(resp);
      });
  }

}

interface ExpenseElement{
  id: number;
  name: string;
}

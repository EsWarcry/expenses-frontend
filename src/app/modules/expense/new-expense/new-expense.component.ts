import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../shared/material.module';
import { CommonModule } from '@angular/common';
import { ExpenseTypeService } from '../../shared/services/expense-type.service';
import { take } from 'rxjs';

@Component({
  selector: 'app-new-expense',
  standalone: true,
  imports: [MaterialModule, FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './new-expense.component.html',
  styleUrl: './new-expense.component.css'
})
export class NewExpenseComponent implements OnInit {

  stateForm = '';
  public expenseForm!: FormGroup;
  public errorData: any;
  expenseTypes: ExpenseType[] = [];

  private fb = inject(FormBuilder);
  private expenseTypeService = inject(ExpenseTypeService);


  ngOnInit(): void {
    this.expenseForm = this.fb.group({
      expenseTypeId: [''],
      expenseDate: [''],
      amount: [''],
      mileage: [''],
      description: ['']

    });
    this.getExpenseTypes();

  }

  getExpenseTypes1() {
    this.expenseTypeService.getExpenseTypes()
      .subscribe((data: any) => {
        this.expenseTypes = data.data;
        console.log("La data es: ", data.data);
      }, (error: any) => {
        console.log("Error al consultar tipos de gastos");
      })
  }

  getExpenseTypes() {
    this.expenseTypeService.getExpenseTypes().pipe(take(1))
      .subscribe({
        next: (response: any) => {
          if (response && response.data) {
            this.expenseTypes = response.data;
          }
        },
        error: (error: any) => {
          console.log("Error al consultar tipos de gastos", error);
        }
      });
  }

  onSave() {

  }


  previewImage: string | null = null;
  selectedFile: File | null = null;
  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.selectedFile = file;

    // Generar preview local
    const reader = new FileReader();
    reader.onload = () => this.previewImage = reader.result as string;
    reader.readAsDataURL(file);
  }

  onCancel() { }

}

export interface ExpenseType {
  id: number;
  name: string;
}

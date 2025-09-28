import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { MaterialModule } from '../../shared/material.module';
import { FormBuilder, FormGroup, FormsModule, Validators, ReactiveFormsModule } from "@angular/forms";
import { ExpenseTypeService } from '../../shared/services/expense-type.service';

@Component({
  selector: 'app-new-expense-type',
  standalone: true,
  imports: [MatDialogModule, MaterialModule, FormsModule, ReactiveFormsModule],
  templateUrl: './new-expense-type.component.html',
  styleUrl: './new-expense-type.component.css'
})
export class NewExpenseTypeComponent implements OnInit{
 

  public stateForm = "";
  private dialogRef = inject(MatDialogRef);
  private fb = inject(FormBuilder);
  private expenseTypeService = inject(ExpenseTypeService);

  private data = inject(MAT_DIALOG_DATA);
  private errorData: any;

  public expenseTypeForm !: FormGroup;

   ngOnInit(): void {
    this.expenseTypeForm = this.fb.group({
      name: ['', Validators.required]
    });
    if(this.data){
      this.stateForm = "Actualizar";
      this.expenseTypeForm.patchValue(this.data);
    } else {
      this.stateForm = "Agregar";
    }
  }

  onSave(){
    if (this.expenseTypeForm.invalid){
      this.expenseTypeForm.markAllAsTouched();
      return;
    }
    const formData = this.expenseTypeForm.value;

    if(this.stateForm === "Actualizar" && this.data && this.data.id){
      this.expenseTypeService.updateExpenseType(formData, this.data.id).subscribe({
        next: (response) => {
          this.dialogRef.close(1);
        },
        error: (error) => {
          console.log("error al actualizar: ", error.error);
          this.errorData = error.error.data;
        }
      })
    } else {
      this.expenseTypeService.createExpenseType(formData).subscribe({
        next: (response) => {
          this.dialogRef.close(1);
        }, 
        error: (error) => {
          console.log('Error al guardar:', error);
          this.errorData = error.error.data;
        }
      })
    }
  }

  onCancel(){
    this.dialogRef.close(2);
  }
}

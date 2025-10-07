import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MaterialModule } from '../../shared/material.module';
import { CommonModule } from '@angular/common';
import { ExpenseTypeService } from '../../shared/services/expense-type.service';
import { take } from 'rxjs';
import { KeycloakService } from 'keycloak-angular';
import { UserService } from '../../shared/services/user.service';
import { ExpenseService } from '../../shared/services/expense.service';
import { MatDialogRef } from '@angular/material/dialog';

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
  loading = false;

  private fb = inject(FormBuilder);
  private expenseTypeService = inject(ExpenseTypeService);
  private keycloakService = inject(KeycloakService);
  private userService = inject(UserService);
  private expenseService = inject(ExpenseService);
  private dialogRef = inject(MatDialogRef);

  selectedFileName: string = '';


  ngOnInit(): void {


    this.expenseForm = this.fb.group({
      userId: [null, Validators.required],
      expenseTypeId: [null, Validators.required],
      expenseDate: [null, Validators.required],
      amount: [null, Validators.required],
      mileage: [''],
      description: [''],
      imageUrl: ['']

    });
    this.getExpenseTypes();
    this.loadUserIdFromKeycloak();

  }

  private loadUserIdFromKeycloak(): void {
    const keycloakId = this.keycloakService.getKeycloakInstance().tokenParsed?.sub;

    if (keycloakId) {
      this.userService.getUserByKeycloakId(keycloakId)
        .pipe(take(1))
        .subscribe({
          next: (resp) => {
            if (resp.status === 'success' && resp.data) {
              this.expenseForm.patchValue({
                userId: resp.data.id
              });
            } else {
              console.warn("No se pudo obtener el usuario keycloakId");
            }
          },
          error: (err) => {
            console.warn("Error al obtener el usuario:", err);
          }
        })
    }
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

  onSave(): void {
    if (this.expenseForm.invalid) return;

    this.loading = true;

    const expenseData = { ...this.expenseForm.value };

    // Ajusta la zona horaira para que no haya ese desface por un dia.
    if (expenseData.expenseDate instanceof Date) {
      const localDate = new Date(expenseData.expenseDate);
      localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
      expenseData.expenseDate = localDate.toISOString().split('T')[0];
    }

    this.expenseService.createExpense(expenseData)
      .pipe(take(1))
      .subscribe({
        next: (resp) => {
          console.log("Gasto guardado con éxito", resp);
          console.log("la fecha es: ", expenseData.expenseDate);
          this.loading = false;
          this.dialogRef.close(1);
        },
        error: (err) => {
          console.error("Error al guardar gasto");
          this.loading = false;
        },
      });

  }




  previewImage: string | null = null;
  selectedFile: File | null = null;

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.selectedFile = file;
    this.selectedFileName = file.name;

    // Generar preview local
    const reader = new FileReader();
    reader.onload = () => this.previewImage = reader.result as string;
    reader.readAsDataURL(file);

    this.expenseService.uploadImage(file).subscribe({
      next: (imageUrl: string) => {
        console.log('Imagen Subida: ', imageUrl);
        this.expenseForm.patchValue({ imageUrl });
      },
      error: (err) => console.log('Error subiendo imagen', err)
    })


  }

  onCancel() { }

}

export interface ExpenseType {
  id: number;
  name: string;
}

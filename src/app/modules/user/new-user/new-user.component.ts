import { Component, inject, OnInit } from '@angular/core';
import { MaterialModule } from '../../shared/material.module';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { UserService } from '../../shared/services/user.service';
import { take } from 'rxjs';

@Component({
  selector: 'app-new-user',
  standalone: true,
  imports: [MaterialModule, FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './new-user.component.html',
  styleUrl: './new-user.component.css'
})
export class NewUserComponent implements OnInit {

  stateForm = "";
  public userForm !: FormGroup;
  public errorData: any;
  roles: string [] = [];

  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef);
  private userService = inject(UserService);
  private data = inject(MAT_DIALOG_DATA);

  ngOnInit(): void {

    this.userForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phone: ['', Validators.required],
      role: ['', Validators.required]
    });
    if (this.data) {
      this.stateForm = "Actualizar";
      this.userForm.patchValue(this.data);
    } else {
      this.stateForm = "Agregar"
    }
    this.getRoles();
  }


  onSave() {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const formData = this.userForm.value;

    if (this.stateForm === "Actualizar" && this.data && this.data.id) {
      // Lógica para actualizar
      this.userService.updateUser(formData, this.data.id).subscribe({
        next: (response) => {
          this.dialogRef.close(1);
        },
        error: (error) => {
          console.error('Error al actualizar:', error.error);
          this.errorData = error.error.data;
          //this.dialogRef.close(2);
        }
      });
    } else {
      // Lógica para guardar
      this.userService.registerUser(formData).subscribe({
        next: (response) => {
          this.dialogRef.close(1);
        },
        error: (error) => {
          console.error('Error al guardar:', error);
          this.errorData = error.error.data;
          //this.dialogRef.close(2);
        }
      });
    }
  }


  onCancel() {
    this.dialogRef.close(2);
  }

  updateForm(data: any) {
    this.userForm = this.fb.group({
      username: [data.username, Validators.required],
      email: [data.email, Validators.required],
      firstName: [data.firstName, Validators.required],
      lastName: [data.lastName, Validators.required],
      phone: [data.phone, Validators.required],
      role: [data.role, Validators.required]
    })
  }

  getRoles() {
    console.log("entro lista de roles");
    this.userService.getRolesUser().pipe(take(1))
      .subscribe({
        next: (response: any) => {
          if (response) {
            //this.roles = response;
            this.roles = (response as string[]).filter(
              role => !['offline_access', 'uma_authorization', 'default-roles-app-gastos'].includes(role)
            );
            console.log("los roles son " + response);
          }
        },
        error: (error: any) => {
          console.log("Error al consultar tipos de gastos", error);
        }
      });
  }

}

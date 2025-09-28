import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MaterialModule } from '../../shared/material.module';
import { CommonModule } from '@angular/common';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { UserService } from '../../shared/services/user.service';
import { retry, take } from 'rxjs';
import { HttpClientModule } from '@angular/common/http';
import { NewUserComponent } from '../new-user/new-user.component';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarRef, SimpleSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [MaterialModule, CommonModule, HttpClientModule],
  templateUrl: './user.component.html',
  styleUrl: './user.component.css'
})
export class UserComponent implements OnInit{

  public userService = inject(UserService);

  public loading = false;
  public errorMessage = '';
  public dataSource = new MatTableDataSource<UserElement>();
  private snackBar = inject(MatSnackBar);
  
  public dialog = inject(MatDialog);
  //@ViewChild(MatPaginator)
  public paginator: any;

  displayedColumns: string[] = ['id', 'username', 'firstName', 'lastName', 'phone', 'actions'];

  ngOnInit(): void {
    this.getUsers();
  }

  getUsers(){
    this.loading = true;
    this.userService.getUsers()
      .pipe(take(1))
        .subscribe({
          next: (data: any) => {
            console.log('Users: ', data);
            
            this.processUsersResponse(data);
            this.loading = false;
          },
          error: (error) => {
            console.log('Error', error);
            this.errorMessage= 'Error al cargar usuarios';
            this.loading = false;
          },
        });
  }

  processUsersResponse(resp: any){
    if(resp.status == "success" && resp.data){
      this.dataSource = new MatTableDataSource<UserElement>(resp.data);
      this.dataSource.paginator = this.paginator;
    }else {
      console.warn('La respuesta de la API, no contiene datos válidos.');
      this.dataSource = new MatTableDataSource<UserElement>([]);
    }
  }  

  

  openUserDialog(){
    const dialogRef = this.dialog.open(NewUserComponent, {
      width: '450px',
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if(result == 1){
        this.openSnackBar("Usuario registrado ", "con exito!");
        this.getUsers();
      } else if (result == 2 ){
        this.openSnackBar("Se produjo un error, al registrar usuario", "Error");
      }
    }) 
  }

  openSnackBar(message: string, action: string): MatSnackBarRef<SimpleSnackBar>{
    return this.snackBar.open(message, action, {
      duration:2000
    });
  }

  edit(id: number, username: string, email: string, firstName: string, lastName: string, phone: string){
    const dialogRef = this.dialog.open(NewUserComponent, {
      width: '450px',
      data: {id:id, username: username, email: email, firstName: firstName, lastName: lastName, phone: phone}
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if(result == 1){
        this.openSnackBar("Usuario actualizado", "Exito!");
        this.getUsers();
      } else if(result == 2){
        this.openSnackBar("Ocurrió un error al actualizar usuario", "Erro!")
      }
    })
  }

  searchUsers(keyword: string){
    if(keyword.length === 0){
      return this.getUsers();
    }

    this.userService.searchUsers(keyword)
      .subscribe((resp: any) => {
        this.processUsersResponse(resp);
      })
  }
  
}

interface UserElement{
    id: number;
    keycloakId: string;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
}

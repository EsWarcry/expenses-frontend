import { Component } from '@angular/core';
import { MaterialModule } from '../shared/material.module';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { MatTableDataSource } from '@angular/material/table';
import { FormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { InventoryService } from '../shared/services/inventory.service';
import { saveAs } from 'file-saver';

interface InventoryQueryDTO {
  ci?: string;
  serialNumber?: string;
}

interface InventoryItemDTO {
  type: string;
  brand: string;
  model: string;
  serialNumber: string;
  ci: string;
  queryDate: string;
  userName: string;
}


@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [MaterialModule,FormsModule, CommonModule, HttpClientModule],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.css'
})
export class InventoryComponent {
  ci: string = '';
  serialNumber: string = '';
  tempList: InventoryQueryDTO[] = [];
  results: InventoryItemDTO[] = [];
  
  displayedColumns = ['type', 'brand', 'model', 'serialNumber', 'ci', 'queryDate', 'userName'];

  loading: boolean = false;

  

  constructor(
    private inventoryService: InventoryService,
    private snackBar: MatSnackBar
  ) {}

  // Añadir elemento a la lista temporal
  addItem() {

    
    if (!this.ci && !this.serialNumber) {
      this.snackBar.open('Debe introducir un Código de Inventario o un Número de Serie.', 'Cerrar', { duration: 3000 });
      return;
    }

    const exists = this.tempList.some(
      item => item.ci === this.ci || item.serialNumber === this.serialNumber
    );

    if (exists) {
      this.snackBar.open('Este elemento ya está en la lista.', 'Cerrar', { duration: 3000 });
      return;
    }

    this.tempList.push({
      ci: this.ci.trim() || undefined,
      serialNumber: this.serialNumber.trim() || undefined
    });

    this.ci = '';
    this.serialNumber = '';
  }

  // Eliminar elemento individual
  removeItem(index: number) {
    this.tempList.splice(index, 1);
  }

  // Limpiar toda la lista
  clearList() {
    this.tempList = [];
    this.results = [];
  }

  // Consultar información del inventario desde el backend
  consult() {
    if (this.tempList.length === 0) {
      this.snackBar.open('Debe añadir al menos un elemento antes de consultar.', 'Cerrar', { duration: 3000 });
      return;
    }

    this.loading = true;
    
    this.inventoryService.queryInventory(this.tempList).subscribe({
      next: (resp) => {
        this.results = resp.data;
        this.loading = false;
        this.snackBar.open('Consulta completada correctamente.', 'Cerrar', { duration: 3000 });
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.snackBar.open('Error al realizar la consulta.', 'Cerrar', { duration: 3000 });
      }
    });
  }

  // Exportar a Excel
  exportExcel() {
    if (this.results.length === 0) {
      this.snackBar.open('No hay datos para exportar.', 'Cerrar', { duration: 3000 });
      return;
    }

    this.inventoryService.exportToExcel(this.results).subscribe({
      next: (blob) => {
        saveAs(blob, `inventario_${new Date().toISOString().slice(0,10)}.xlsx`);
        this.snackBar.open('Archivo Excel exportado correctamente.', 'Cerrar', { duration: 3000 });
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Error al exportar Excel.', 'Cerrar', { duration: 3000 });
      }
    });
  }
}

import { Component, signal } from '@angular/core';
import { OrdenService } from '../../../core/services/orden/orden.service';
import { WebsocketService } from '../../../core/websocket/websocket.service';
import { Router } from '@angular/router';
import { OrdenResponseDTO } from '../../../core/models/orden/OrdenResponseDTO';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-todas-ordenes',
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './todas-ordenes.html',
  styleUrls: [
    '../ordenes.css',
    './todas-ordenes.css'
  ]
})
export class TodasOrdenes {
  constructor(
    private readonly ordenService: OrdenService,
    private readonly router: Router
  ) {}

  ordenes = signal<OrdenResponseDTO[]>([]);

  currentPage: number = 0;
  pageSize: number = 6;
  totalPages: number = 0;
  totalElements: number = 0;
  pageNumbers: number[] = [];
  isModalExportActive: boolean = false;

  exportOption: string = 'pagina';
  ngOnInit(): void {
  this.cargarOrdenes();
  }

  cargarOrdenes(page: number = 0): void {
  this.ordenService.obtenerOrdenesPorEstado(page, this.pageSize, 'PAGADA')
    .subscribe(response => {
      this.ordenes.set(response.content);
       this.currentPage = response.page.number;
        this.totalPages = response.page.totalPages;
        this.totalElements = response.page.totalElements;

        this.generarPaginas();
    });
  }

  generarPaginas(): void {
    this.pageNumbers = [];

    for (let i = 1; i <= this.totalPages; i++) {
      this.pageNumbers.push(i);
    }
  }
  mostrarModalExportar(){
    this.isModalExportActive = !this.isModalExportActive;
  }
  exportar(): void {
    let observable;

    if (this.exportOption === 'pagina') {
      observable = this.ordenService.exportarOrdenes(
        this.currentPage,
        this.pageSize
      );
    } else {
      observable = this.ordenService.exportarOrdenes();
    }

    observable.subscribe(blob => {
      this.descargarArchivo(blob);
      this.isModalExportActive = false;
    });
  }
  irAOrdenes(){
    this.router.navigate(['/inicio/ordenes']);
  }
  private descargarArchivo(blob: Blob): void {
    const file = new Blob([blob], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    const url = window.URL.createObjectURL(file);
    const a = document.createElement('a');

    a.href = url;
    a.download = 'ordenes.xlsx';
    a.style.display = 'none';

    document.body.appendChild(a);
    a.click();

    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}

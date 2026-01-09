import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductoService } from '../../services/producto.service';
import { Producto } from '../../models/producto.model';

@Component({
  selector: 'app-producto-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './producto-list.html',
  styleUrl: './producto-list.css'
})
export class ProductoListComponent implements OnInit {
  private productoService = inject(ProductoService);

  productos: Producto[] = [];
  loading = false;
  error = '';
  currentPage = 1;
  totalCount = 0;

  ngOnInit() {
    this.loadProductos();
  }

  loadProductos() {
    this.loading = true;
    this.error = '';

    this.productoService.getProductos({ page: this.currentPage }).subscribe({
      next: (response) => {
        this.productos = response.results;
        this.totalCount = response.count;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar productos: ' + err.message;
        this.loading = false;
      }
    });
  }

  deleteProducto(id: number, nombre: string) {
    if (confirm(`¿Estás seguro de eliminar el producto "${nombre}"?`)) {
      this.productoService.deleteProducto(id).subscribe({
        next: () => {
          this.loadProductos();
        },
        error: (err) => {
          this.error = 'Error al eliminar producto: ' + err.message;
        }
      });
    }
  }

  nextPage() {
    this.currentPage++;
    this.loadProductos();
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadProductos();
    }
  }
}

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ProductoService } from '../../services/producto.service';

@Component({
  selector: 'app-producto-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './producto-form.html',
  styleUrl: './producto-form.css'
})
export class ProductoFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productoService = inject(ProductoService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  productoForm!: FormGroup;
  isEditMode = false;
  productoId: number | null = null;
  loading = false;
  error = '';

  ngOnInit() {
    this.initForm();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.productoId = +id;
      this.loadProducto(this.productoId);
    }
  }

  initForm() {
    this.productoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(200)]],
      descripcion: [''],
      precio: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      activo: [true]
    });
  }

  loadProducto(id: number) {
    this.loading = true;
    this.productoService.getProducto(id).subscribe({
      next: (producto) => {
        this.productoForm.patchValue({
          nombre: producto.nombre,
          descripcion: producto.descripcion,
          precio: producto.precio,
          stock: producto.stock,
          activo: producto.activo
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar producto: ' + err.message;
        this.loading = false;
      }
    });
  }

  onSubmit() {
    if (this.productoForm.invalid) {
      Object.keys(this.productoForm.controls).forEach(key => {
        this.productoForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading = true;
    const formData = this.productoForm.value;

    if (this.isEditMode && this.productoId) {
      this.productoService.updateProducto(this.productoId, formData).subscribe({
        next: () => {
          this.router.navigate(['/productos']);
        },
        error: (err) => {
          this.error = 'Error al actualizar producto: ' + err.message;
          this.loading = false;
        }
      });
    } else {
      this.productoService.createProducto(formData).subscribe({
        next: () => {
          this.router.navigate(['/productos']);
        },
        error: (err) => {
          this.error = 'Error al crear producto: ' + err.message;
          this.loading = false;
        }
      });
    }
  }

  cancel() {
    this.router.navigate(['/productos']);
  }

  getErrorMessage(fieldName: string): string {
    const control = this.productoForm.get(fieldName);
    if (control?.hasError('required')) return `${fieldName} es requerido`;
    if (control?.hasError('min')) return `${fieldName} debe ser mayor o igual a 0`;
    if (control?.hasError('maxLength')) return `${fieldName} es demasiado largo`;
    return '';
  }
}

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Producto,
  ProductoCreate,
  ProductoUpdate,
  ProductoListResponse
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/productos`;

  getProductos(params?: {
    page?: number;
    page_size?: number;
    search?: string;
    ordering?: string;
  }): Observable<ProductoListResponse> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.page) {
        httpParams = httpParams.set('page', params.page.toString());
      }
      if (params.page_size) {
        httpParams = httpParams.set('page_size', params.page_size.toString());
      }
      if (params.search) {
        httpParams = httpParams.set('search', params.search);
      }
      if (params.ordering) {
        httpParams = httpParams.set('ordering', params.ordering);
      }
    }

    return this.http.get<ProductoListResponse>(`${this.apiUrl}/`, { params: httpParams });
  }

  getProducto(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/${id}/`);
  }

  createProducto(producto: ProductoCreate): Observable<Producto> {
    return this.http.post<Producto>(`${this.apiUrl}/`, producto);
  }

  updateProducto(id: number, producto: ProductoUpdate): Observable<Producto> {
    return this.http.patch<Producto>(`${this.apiUrl}/${id}/`, producto);
  }

  deleteProducto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}/`);
  }

  getProductosActivos(): Observable<ProductoListResponse> {
    const params = new HttpParams().set('activo', 'true');
    return this.http.get<ProductoListResponse>(`${this.apiUrl}/`, { params });
  }
}

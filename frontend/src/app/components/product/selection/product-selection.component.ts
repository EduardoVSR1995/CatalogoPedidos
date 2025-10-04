import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTable } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map, merge, startWith, switchMap } from 'rxjs';
import { ProductService } from '../../../shared/services/product.service';
import { Product, ProductRequest } from '../../../shared/models';

@Component({
  selector: 'app-product-selection',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatProgressSpinnerModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    ReactiveFormsModule
  ],
  templateUrl: './product-selection.component.html',
  styleUrl: './product-selection.component.scss'
})
export class ProductSelectionComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatTable) table!: MatTable<Product>;

  products: Product[] = [];
  displayedColumns = ['name', 'sku', 'price', 'stockQuantity', 'actions'];
  searchControl = new FormControl('');
  
  isLoading = signal<boolean>(false);
  totalItems = 0;
  pageSize = 10;

  constructor(
    private productService: ProductService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadProducts();
  }

  ngAfterViewInit() {
    // Observar mudanças na paginação, ordenação e busca
    merge(
      this.paginator.page,
      this.sort.sortChange,
      this.searchControl.valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        map(e =>{
          this.loadProducts();
        })
      )
    ).subscribe();
  }

  loadProducts() {
    this.isLoading.set(true);
    
    const request: ProductRequest = {
      page: this.paginator?.pageIndex + 1 || 1,
      pageSize: this.paginator?.pageSize || this.pageSize,
      searchTerm: this.searchControl.value || '',
      sortBy: this.sort?.active,
      sortDirection: this.sort?.direction as 'asc' | 'desc'
    };

    this.productService.getPaged(request).pipe(debounceTime(100)).subscribe({
      next: (response) => {
        if (response.codRetorno === 0 && response.data) {
          this.products = response.data.items;
          this.totalItems = response.data.totalItems;
          this.table?.renderRows();
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.snackBar.open('Erro ao carregar produtos', 'Fechar', { duration: 3000 });
        this.isLoading.set(false);
      }
    });
  }

  addToOrder(product: Product) {
    // TODO: Implementar adição ao carrinho
    this.snackBar.open(`${product.name} adicionado ao pedido`, 'Fechar', { duration: 2000 });
  }
}
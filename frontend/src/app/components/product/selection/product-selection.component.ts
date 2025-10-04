import { Component, OnInit, ViewChild } from '@angular/core';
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
import { debounceTime, distinctUntilChanged, merge, startWith, switchMap } from 'rxjs';
import { ProductService } from '../../../shared/services/product.service';
import { Product } from '../../../shared/models';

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
  
  isLoading = false;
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
        startWith('')
      )
    ).subscribe(() => {
      this.loadProducts();
    });
  }

  loadProducts() {
    this.isLoading = true;
    
    const request = {
      page: this.paginator?.pageIndex + 1 || 1,
      pageSize: this.paginator?.pageSize || this.pageSize,
      searchTerm: this.searchControl.value || '',
      sortBy: this.sort?.active,
      sortDirection: this.sort?.direction
    };

    // this.productService.getPaged(request).subscribe({
    //   next: (response) => {
    //     if (response.cod_retorno === 0 && response.data) {
    //       this.products = response.data.items;
    //       this.totalItems = response.data.totalItems;
    //       this.table.renderRows();
    //     }
    //     this.isLoading = false;
    //   },
    //   error: () => {
    //     this.snackBar.open('Erro ao carregar produtos', 'Fechar', { duration: 3000 });
    //     this.isLoading = false;
    //   }
    // });
    this.isLoading = false;
  }

  addToOrder(product: Product) {
    // TODO: Implementar adição ao carrinho
    this.snackBar.open(`${product.name} adicionado ao pedido`, 'Fechar', { duration: 2000 });
  }
}
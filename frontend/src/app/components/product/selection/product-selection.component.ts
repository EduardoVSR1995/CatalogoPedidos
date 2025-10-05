import { AfterViewInit, Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTable, MatTableDataSource } from '@angular/material/table';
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
import { PaginationRequest, Product } from '../../../shared/models';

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
export class ProductSelectionComponent implements AfterViewInit  {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatTable) table!: MatTable<Product>;

  displayedColumns = ['name', 'sku', 'price', 'stockQuantity'];
  searchControl = new FormControl('');
  dataSource = new MatTableDataSource<Product>();

  isLoading = signal<boolean>(false);
  totalItems = 0;
  pageSize = 10;

  constructor(
    private productService: ProductService,
    private snackBar: MatSnackBar
  ) {}

  ngAfterViewInit() {
    merge(
      this.sort.sortChange,
      this.paginator.page,
      this.searchControl.valueChanges.pipe(
        startWith(''),
        debounceTime(300),
        map(search => {
          this.paginator.pageIndex = 0;
          return search;
        }),
      )
    ).pipe(switchMap(e => this.loadProducts())).subscribe();
  }

  loadProducts() {
    this.isLoading.set(true);
    
    const request: PaginationRequest = {
      page: this.paginator?.pageIndex + 1 || 1,
      pageSize: this.paginator?.pageSize || this.pageSize,
      searchTerm: this.searchControl.value || '',
      sortBy: this.sort?.active,
      sortDirection: this.sort?.direction as 'asc' | 'desc'
    };

    return this.productService.getPaged(request).pipe(
      map(response =>
      {
      if (response.codRetorno === 0 && response.data) {
          this.dataSource.data = response.data.items;
          this.totalItems = response.data.totalItems;
          this.table?.renderRows();
        }
        this.isLoading.set(false);
      },
    ));
  }
}
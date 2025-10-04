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
import { ProductService } from '../../shared/services/product.service';
import { Product } from '../../shared/models';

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
  template: `
    <div class="container">
      <mat-form-field>
        <mat-label>Buscar produtos</mat-label>
        <input matInput [formControl]="searchControl" placeholder="Digite nome ou SKU">
        <mat-icon matSuffix>search</mat-icon>
      </mat-form-field>

      <div class="mat-elevation-z8">
        <div class="loading-shade" *ngIf="isLoading">
          <mat-spinner></mat-spinner>
        </div>

        <mat-table [dataSource]="products" matSort>
          <ng-container matColumnDef="name">
            <mat-header-cell *matHeaderCellDef mat-sort-header>Nome</mat-header-cell>
            <mat-cell *matCellDef="let product">{{product.name}}</mat-cell>
          </ng-container>

          <ng-container matColumnDef="sku">
            <mat-header-cell *matHeaderCellDef mat-sort-header>SKU</mat-header-cell>
            <mat-cell *matCellDef="let product">{{product.sku}}</mat-cell>
          </ng-container>

          <ng-container matColumnDef="price">
            <mat-header-cell *matHeaderCellDef mat-sort-header>Preço</mat-header-cell>
            <mat-cell *matCellDef="let product">{{product.price | currency:'BRL'}}</mat-cell>
          </ng-container>

          <ng-container matColumnDef="stockQuantity">
            <mat-header-cell *matHeaderCellDef mat-sort-header>Estoque</mat-header-cell>
            <mat-cell *matCellDef="let product">{{product.stockQuantity}}</mat-cell>
          </ng-container>

          <ng-container matColumnDef="actions">
            <mat-header-cell *matHeaderCellDef>Ações</mat-header-cell>
            <mat-cell *matCellDef="let product">
              <button mat-icon-button color="primary" (click)="addToOrder(product)" [disabled]="product.stockQuantity <= 0">
                <mat-icon>add_shopping_cart</mat-icon>
              </button>
            </mat-cell>
          </ng-container>

          <mat-header-row *matHeaderRowDef="displayedColumns"></mat-header-row>
          <mat-row *matRowDef="let row; columns: displayedColumns;"></mat-row>
        </mat-table>

        <mat-paginator
          [length]="totalItems"
          [pageSize]="pageSize"
          [pageSizeOptions]="[5, 10, 25, 50]"
          showFirstLastButtons>
        </mat-paginator>
      </div>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    mat-form-field {
      width: 100%;
      margin-bottom: 20px;
    }

    .loading-shade {
      position: absolute;
      top: 0;
      left: 0;
      bottom: 0;
      right: 0;
      background: rgba(0, 0, 0, 0.15);
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .mat-mdc-table {
      width: 100%;
      background: white;
    }

    .mat-column-actions {
      max-width: 80px;
    }

    .mat-mdc-row:hover {
      background: whitesmoke;
    }
  `]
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
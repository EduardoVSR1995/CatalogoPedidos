import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTable, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { debounceTime, distinctUntilChanged, map, merge, of } from 'rxjs';
import { OrderService } from '../../../shared/services/order.service';
import { Order, OrderStatus, PaginationRequest } from '../../../shared/models';

@Component({
  selector: 'app-order-selection',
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
    MatMenuModule,
    ReactiveFormsModule
  ],
  templateUrl: './order-selection.component.html',
  styleUrl: './order-selection.component.scss'
})
export class OrderSelectionComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatTable) table!: MatTable<Order>;

  displayedColumns = ['customer', 'total', 'status', 'createdAt', 'actions'];
  searchControl = new FormControl('');
  dataSource = new MatTableDataSource<Order>();

  isLoading = signal<boolean>(false);
  totalItems = 0;
  pageSize = 10;
  OrderStatus = OrderStatus;

  constructor(
    private orderService: OrderService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadOrders();
  }

  ngAfterViewInit() {
    merge(
      this.sort.sortChange,
      this.paginator.page,
      this.searchControl.valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        map(search => {
          if (typeof search !== 'string' || search.length < 3) return of([]);
          this.paginator.pageIndex = 0;
          return search;
        })
      )
    ).subscribe(() => {
      this.loadOrders();
    });
  }

  loadOrders() {
    this.isLoading.set(true);
    
    const request: PaginationRequest = {
      page: this.paginator?.pageIndex + 1 || 1,
      pageSize: this.paginator?.pageSize || this.pageSize,
      searchTerm: this.searchControl.value || '',
      sortBy: this.sort?.active,
      sortDirection: this.sort?.direction as 'asc' | 'desc'
    };

    this.orderService.getPaged(request).subscribe({
      next: (response) => {
          this.dataSource.data = response.data!.items;
          this.totalItems = response.data!.totalItems;
          this.table?.renderRows();
          this.isLoading.set(false);
      },
      complete: () => {
        this.isLoading.set(false);
      }
    });
  }

  getStatusLabel(status: string): string {
    switch (parseInt(status)) {
      case OrderStatus.Created:
        return 'Criado';
      case OrderStatus.Paid:
        return 'Pago';
      case OrderStatus.Cancelled:
        return 'Cancelado';
      default:
        return 'Desconhecido';
    }
  }

  getStatusColor(status: string): string {
    switch (parseInt(status)) {
      case OrderStatus.Created:
        return 'accent';
      case OrderStatus.Paid:
        return 'primary';
      case OrderStatus.Cancelled:
        return 'warn';
      default:
        return '';
    }
  }

  updateStatus(order: Order, newStatus: OrderStatus) {
    if (order.status === newStatus) return;

    // this.orderService.updateStatus(order.id, newStatus).subscribe({
    //   next: (response) => {
    //       this.loadOrders();
    //   }
    // });
  }
}
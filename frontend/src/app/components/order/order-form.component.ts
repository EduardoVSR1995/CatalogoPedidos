import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIcon } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, Subject, debounceTime, distinctUntilChanged, map, of, startWith, switchMap, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { OrderService } from '../../shared/services/order.service';
import { CustomerService } from '../../shared/services/customer.service';
import { ProductService } from '../../shared/services/product.service';
import { Customer, Order, OrderItem, PaginationRequest, Product } from '../../shared/models';

@Component({
    selector: 'app-order-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatSelectModule,
        MatAutocompleteModule,
        MatIcon
    ],
    templateUrl: './order-form.component.html',
    styleUrl: './order-form.component.scss' 
})
export class OrderFormComponent implements OnInit, OnDestroy {
    orderForm: FormGroup;
    customers: Customer[] = [];
    products: Product[] = [];
    selectedCustomer: Customer | null = null;
    filteredProducts$: Observable<Product[]> = of([]);
    filteredCustomers$: Observable<Customer[]> = of([]);
    totalAmount: number = 0;
    private destroy$ = new Subject<void>();

    constructor(
        private fb: FormBuilder,
        private router: Router,
        private orderService: OrderService,
        private customerService: CustomerService,
        private productService: ProductService,
        private snackBar: MatSnackBar
    ) {
        this.orderForm = this.fb.group({
            customerId: ['', Validators.required],
            customerSearch: ['', Validators.required],
            items: this.fb.array([])
        });
    }

    ngOnInit() {
        this.loadCustomers();
        this.loadProducts();
        this.setupProductFilter();
        this.setupCustomerFilter();
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }

    get items() {
        return this.orderForm.get('items') as FormArray;
    }

    displayCustomerFn(customer: Customer): string {
        return customer ? customer.name : '';
    }

    createNewCustomer() {
        this.router.navigate(['/criar/usuario']);
    }

    private loadCustomers() {
        this.customerService.getAll().subscribe(response => {
            if (response.codRetorno === 0 && response.data) {
                this.customers = response.data;
            }
        });
    }

    private loadProducts() {
        this.productService.getAll().subscribe(response => {
            if (response.codRetorno === 0 && response.data) {
                this.products = response.data;
            }
        });
    }

    private setupCustomerFilter() {
        const customerSearch = this.orderForm.get('customerSearch');
        if (customerSearch) {
            this.filteredCustomers$ = customerSearch.valueChanges.pipe(
                takeUntil(this.destroy$),
                startWith(''),
                debounceTime(300),
                switchMap(value => {
                    const searchTerm = typeof value === 'string' ? value : value?.name || '';

                    const request: PaginationRequest = {
                          page: 1,
                          pageSize: 10,
                          searchTerm: searchTerm,
                          sortBy: 'asc',
                          sortDirection: 'asc'
                        };

                    return this.customerService.getPaged(request).pipe(
                        map(response => {
                            if (response.codRetorno === 0 && response.data) {
                                return response.data.items;
                            }
                            return [];
                        })
                    );
                })
            );
        }
    }

    private _filterCustomers(customers: Customer[], searchTerm: string): Customer[] {
        const filterValue = searchTerm.toLowerCase();
        return customers.filter(customer =>
            customer.name.toLowerCase().includes(filterValue) ||
            customer.document.toLowerCase().includes(filterValue) ||
            customer.email.toLowerCase().includes(filterValue)
        );
    }

    onCustomerSelected(event: any) {
        const customer = event.option.value;
        if (customer) {
            this.selectedCustomer = customer;
            this.orderForm.patchValue({
                customerId: customer.id
            });
        }
    }

    private setupProductFilter() {
        const productSearch = this.orderForm.get('productSearch');
        if (productSearch) {
            this.filteredProducts$ = productSearch.valueChanges.pipe(
                takeUntil(this.destroy$),
                startWith(''),
                debounceTime(300),
                distinctUntilChanged(),
                map(value => {
                    const name = typeof value === 'string' ? value : value?.name;
                    return name ? this._filter(name) : this.products.slice();
                })
            );
        }
    }

    private _filter(name: string): Product[] {
        const filterValue = name.toLowerCase();
        return this.products.filter(product =>
            product.name.toLowerCase().includes(filterValue) ||
            product.sku.toLowerCase().includes(filterValue)
        );
    }

    addItem() {
        const itemForm = this.fb.group({
            productId: ['', Validators.required],
            productSearch: ['', Validators.required],
            quantity: [1, [Validators.required, Validators.min(1)]],
            unitPrice: [{ value: 0, disabled: true }],
            lineTotal: [{ value: 0, disabled: true }]
        });

        this.items.push(itemForm);
    }

    removeItem(index: number) {
        this.items.removeAt(index);
        this.calculateTotal();
    }

    onProductSelected(event: any, index: number) {
        const product = event.option.value;
        const itemForm = this.items.at(index);

        itemForm.patchValue({
            productId: product.id,
            unitPrice: product.price,
            productSearch: product.name
        });

        this.updateItemTotal(index);
    }

    updateItemTotal(index: number) {
        const itemForm = this.items.at(index);
        const quantity = itemForm.get('quantity')?.value || 0;
        const unitPrice = itemForm.get('unitPrice')?.value || 0;
        const lineTotal = quantity * unitPrice;

        itemForm.patchValue({ lineTotal });
        this.calculateTotal();
    }

    calculateTotal() {
        this.totalAmount = this.items.controls.reduce((total, item) => {
            return total + (item.get('lineTotal')?.value || 0);
        }, 0);
    }

    onSubmit() {
        if (this.orderForm.valid && this.items.length > 0) {
            const orderData: Omit<Order, 'id' | 'createdAt' | 'status' | 'totalAmount' | 'items'> & {
                items: Array<Omit<OrderItem, 'id' | 'lineTotal' | 'productName' | 'unitPrice'>>
            } = {
                customerId: this.orderForm.get('customerId')?.value,
                items: this.items.controls.map(item => ({
                    productId: item.get('productId')?.value,
                    quantity: item.get('quantity')?.value
                }))
            };

            this.orderService.create(orderData).subscribe({
                next: (response) => {
                    if (response.codRetorno  === 0) {
                        this.snackBar.open('Pedido criado com sucesso!', 'Fechar', {
                            duration: 3000
                        });
                        this.orderForm.reset();
                        while (this.items.length) {
                            this.items.removeAt(0);
                        }
                    } else {
                        this.snackBar.open(response.mensagem || 'Erro ao criar pedido', 'Fechar', {
                            duration: 3000
                        });
                    }
                },
                error: (error) => {
                    this.snackBar.open('Erro ao criar pedido', 'Fechar', {
                        duration: 3000
                    });
                }
            });
        }
    }
}
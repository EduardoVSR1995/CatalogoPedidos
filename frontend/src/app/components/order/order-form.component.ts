import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray, FormControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIcon } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, Subject, debounceTime, distinctUntilChanged, map, of, pairwise, startWith, switchMap, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { OrderService } from '../../shared/services/order.service';
import { CustomerService } from '../../shared/services/customer.service';
import { ProductService } from '../../shared/services/product.service';
import { ApiResponse, Customer, Order, OrderItem, PaginatedResponse, PaginationRequest, Product } from '../../shared/models';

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
    selectedCustomer: Customer | null = null;
    filteredCustomers$: Observable<Customer[]> = of([]);
    totalAmount: number = 0;
    private destroy$ = new Subject<void>();
    filteredProducts: {[key: string]: Observable<Product[]>} = {};
    stockMap = signal<{ [productId: string]: number }>({});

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
    
    onCustomerSelected(event: any) {
        const customer = event.option.value;
        if (customer) {
            this.selectedCustomer = customer;
            this.orderForm.patchValue({
                customerId: customer.id
            });
        }
    }

    private setupProductFilterForItem(itemForm: FormGroup, index: number) {
        const productSearch = itemForm.get('productSearch');
        if (productSearch) {
            const filteredProducts$ = productSearch.valueChanges.pipe(
                takeUntil(this.destroy$),
                startWith(''),
                debounceTime(300),
                distinctUntilChanged(),
                switchMap(value => {
                    const searchTerm = typeof value === 'string' ? value : value?.name || '';

                    const request: PaginationRequest = {
                        page: 1,
                        pageSize: 10,
                        searchTerm: searchTerm,
                        sortBy: 'name',
                        sortDirection: 'asc'
                    };

                    return this.productService.getPaged(request).pipe(
                        map(response => {
                            if (response.codRetorno === 0 && response.data) {
                                return response.data.items;
                            }
                            return [];
                        })
                    );
                })
            );
            this.filteredProducts[`filteredProducts_${index}$`] = filteredProducts$;
        }
    }

    getFilteredProducts(index: number): Observable<Product[]> {
        return this.filteredProducts[`filteredProducts_${index}$`] || of([]);
    }

    addItem() {
        const itemForm = this.fb.group({
            productId: ['', Validators.required],
            productSearch: ['', Validators.required],
            quantity: [1, [Validators.required, Validators.min(1)]],
            unitPrice: [{ value: 0, disabled: true }],
            lineTotal: [{ value: 0, disabled: true }]
        });

        const index = this.items.length;
        this.setupProductFilterForItem(itemForm, index);

        this.items.push(itemForm);
    }

    removeItem(index: number, item: any) {
        this.items.removeAt(index);
        this.calculateTotal();

        this.calculaTotalEstoqueCada(item.productId, item.quantity, '+')

        this.orderForm.updateValueAndValidity();
    }

    onProductSelected(event: any, index: number) {
        const product = event.option.value as Product;
        const itemForm = this.items.at(index) as FormControl;

        this.calculaTotalEstoqueCada(product.id, product.stockQuantity);
        itemForm.get('quantity')?.addValidators(Validators.max(product.stockQuantity))

        itemForm.valueChanges.pipe(
            startWith(itemForm.get('quantity')?.value),
            pairwise(),
            distinctUntilChanged()
        ).subscribe(([oldValue, newValue]) =>
            {
                if(newValue.quantity < 0 || oldValue.quantity < 0)
                {
                    let valorAlterado = 0;
                    if(newValue.quantity < 0 )
                        valorAlterado = newValue.quantity * -1; 
                    if(oldValue.quantity < 0)
                        valorAlterado = oldValue.quantity * -1;
                    itemForm.get('quantity')?.setValue(valorAlterado, {emitEvent: false})
                    return;
                }

                if(oldValue.quantity == newValue.quantity)
                    return;
                
                this.calculaTotalEstoqueCada(oldValue.productId, oldValue.quantity, '+');

                let stock = this.stockMap()[newValue.productId];

                if(stock < newValue.quantity && stock != 0)
                {
                    newValue.quantity = stock;

                    itemForm.get('quantity')?.setValue(newValue.quantity, {emitEvent: false})
                }else if(stock == 0)
                {
                    newValue.quantity = oldValue.quantity;
                    itemForm.get('quantity')?.setValue(newValue.quantity, {emitEvent: false})
                    return;
                }

                this.calculaTotalEstoqueCada(newValue.productId, newValue.quantity, '-')
            }
        );

        itemForm.patchValue({
            productId: product.id,
            unitPrice: product.price,
            productSearch: product.name,
            quantity: itemForm.get('quantity')?.value
        });

        this.updateItemTotal(index, itemForm.get('quantity')?.value);
    }

    calculaTotalEstoqueCada(productId: string, quantidade: number, adicionaDiminui?: '-' | '+')
    {
        const check = this.stockMap()[productId] !== null && this.stockMap()[productId] !== undefined;

        if(check && adicionaDiminui === '-')
            this.stockMap.set({
                    ...this.stockMap(),
                    [productId]: (this.stockMap()[productId] || 0) - quantidade,
                });             
        else if(check && adicionaDiminui === '+' )
                this.stockMap.set({
                    ...this.stockMap(),
                    [productId]: (this.stockMap()[productId] || 0) + quantidade,
                });   
        else if(!check && !adicionaDiminui)
            this.stockMap.set({
                    ...this.stockMap(),
                    [productId]: quantidade,
                });  
    };

    updateItemTotal(index: number, valor: any) {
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
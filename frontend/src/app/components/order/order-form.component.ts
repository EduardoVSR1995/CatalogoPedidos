import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIcon } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { OrderService } from '../../shared/services/order.service';
import { CustomerService } from '../../shared/services/customer.service';
import { ProductService } from '../../shared/services/product.service';
import { Customer, Order, OrderItem, Product } from '../../shared/models';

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
    template: `
    <form [formGroup]="orderForm" (ngSubmit)="onSubmit()">
      <h2>Novo Pedido</h2>

      <mat-form-field>
        <mat-label>Cliente</mat-label>
        <mat-select formControlName="customerId" required>
          <mat-option *ngFor="let customer of customers" [value]="customer.id">
            {{customer.name}}
          </mat-option>
        </mat-select>
        <mat-error *ngIf="orderForm.get('customerId')?.errors?.['required']">
          Cliente é obrigatório
        </mat-error>
      </mat-form-field>

      <div formArrayName="items">
        <h3>Itens do Pedido</h3>
        
        <div *ngFor="let item of items.controls; let i = index" [formGroupName]="i" class="item-row">
          <mat-form-field>
            <mat-label>Produto</mat-label>
            <input matInput
                   type="text"
                   formControlName="productSearch"
                   [matAutocomplete]="auto">
            <mat-autocomplete #auto="matAutocomplete" (optionSelected)="onProductSelected($event, i)">
              <mat-option *ngFor="let product of filteredProducts$ | async" [value]="product">
                {{product.name}} - {{product.sku}}
              </mat-option>
            </mat-autocomplete>
          </mat-form-field>

          <mat-form-field>
            <mat-label>Quantidade</mat-label>
            <input matInput
                   type="number"
                   formControlName="quantity"
                   required
                   (input)="updateItemTotal(i)">
          </mat-form-field>

          <mat-form-field>
            <mat-label>Preço Unitário</mat-label>
            <input matInput
                   type="number"
                   formControlName="unitPrice"
                   readonly>
          </mat-form-field>

          <mat-form-field>
            <mat-label>Total</mat-label>
            <input matInput
                   type="number"
                   formControlName="lineTotal"
                   readonly>
          </mat-form-field>

          <button mat-icon-button color="warn" type="button" (click)="removeItem(i)">
            <mat-icon>delete</mat-icon>
          </button>
        </div>

        <button mat-stroked-button type="button" (click)="addItem()">
          Adicionar Item
        </button>
      </div>

      <mat-form-field>
        <mat-label>Total do Pedido</mat-label>
        <input matInput type="number" [value]="totalAmount" readonly>
      </mat-form-field>

      <button mat-raised-button color="primary" type="submit" [disabled]="orderForm.invalid || !items.length">
        Finalizar Pedido
      </button>
    </form>
  `,
    styles: [`
    form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      max-width: 800px;
      margin: 2rem auto;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    h2, h3 {
      margin-bottom: 1rem;
    }

    .item-row {
      display: grid;
      grid-template-columns: 3fr 1fr 1fr 1fr auto;
      gap: 1rem;
      align-items: center;
      margin-bottom: 1rem;
    }

    button[mat-stroked-button] {
      margin: 1rem 0;
    }

    button[mat-raised-button] {
      margin-top: 2rem;
    }
  `]
})
export class OrderFormComponent implements OnInit {
    orderForm: FormGroup;
    customers: Customer[] = [];
    products: Product[] = [];
    filteredProducts$: Observable<Product[]> | undefined = of([]);
    totalAmount: number = 0;

    constructor(
        private fb: FormBuilder,
        private orderService: OrderService,
        private customerService: CustomerService,
        private productService: ProductService,
        private snackBar: MatSnackBar
    ) {
        this.orderForm = this.fb.group({
            customerId: ['', Validators.required],
            items: this.fb.array([])
        });
    }

    ngOnInit() {
        this.loadCustomers();
        this.loadProducts();
        this.setupProductFilter();
    }

    get items() {
        return this.orderForm.get('items') as FormArray;
    }

    private loadCustomers() {
        this.customerService.getAll().subscribe(response => {
            if (response.cod_retorno === 0 && response.data) {
                this.customers = response.data;
            }
        });
    }

    private loadProducts() {
        this.productService.getAll().subscribe(response => {
            if (response.cod_retorno === 0 && response.data) {
                this.products = response.data;
            }
        });
    }

    private setupProductFilter() {
        this.filteredProducts$ = this.orderForm.get('productSearch')?.valueChanges.pipe(
            startWith(''),
            debounceTime(300),
            distinctUntilChanged(),
            map(value => {
                const name = typeof value === 'string' ? value : value?.name;
                return name ? this._filter(name) : this.products.slice();
            })
        );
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
                    if (response.cod_retorno === 0) {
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
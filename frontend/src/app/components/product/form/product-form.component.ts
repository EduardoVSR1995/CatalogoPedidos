import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { MatOptionModule } from '@angular/material/core';
import { ProductService } from '../../../shared/services/product.service';
import { debounceTime, distinctUntilChanged, Observable, switchMap, map, of } from 'rxjs';
import { Product } from '../../../shared/models';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatAutocompleteModule,
    MatIconModule,
    MatOptionModule
  ],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss'
})
export class ProductFormComponent {
  productForm: FormGroup;
  filteredProducts$!: Observable<Product[]>;
  selectedProduct: Product | null = null;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService
  ) {
    this.productForm = this.fb.group({
      search: [''],
      id: [''],
      name: ['', [Validators.required]],
      sku: ['', [Validators.required]],
      price: ['', [Validators.required, Validators.min(0.01)]],
      stockQuantity: ['', [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    // Configurar autocomplete para busca de produtos
    this.filteredProducts$ = this.productForm.get('search')!.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(value => {
        if (typeof value !== 'string' || value.length < 3) return of([]);
        return this.productService.getPaged({
          page: 1,
          pageSize: 10,
          searchTerm: value
        }).pipe(
          map(response => response.data?.items || [])
        );
      })
    );
  }

  displayFn(product: Product): string {
    return product ? product.name : '';
  }

  selectProduct(product: Product) {
    this.selectedProduct = product;
    this.productForm.patchValue({
      id: product.id,
      name: product.name,
      sku: product.sku,
      price: product.price,
      stockQuantity: product.stockQuantity
    }, { emitEvent: false });
  }

  clearForm() {
    this.selectedProduct = null;
    this.productForm.reset({ emitEvent: false });
  }

  onSubmit() {
    if (this.productForm.valid) {
      const formValue = this.productForm.value;
      const operation = this.selectedProduct 
        ? this.productService.update(formValue.id, formValue)
        : this.productService.create(formValue);

      operation.subscribe({
        next: (response) => {
          if (response.codRetorno === 0) {
            this.clearForm();
          }
        }
      });
    }
  }
}
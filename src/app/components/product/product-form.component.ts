import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProductService } from '../../shared/services/product.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  template: `
    <form [formGroup]="productForm" (ngSubmit)="onSubmit()">
      <h2>Novo Produto</h2>

      <mat-form-field>
        <mat-label>Nome</mat-label>
        <input matInput formControlName="name" required>
        <mat-error *ngIf="productForm.get('name')?.errors?.['required']">
          Nome é obrigatório
        </mat-error>
      </mat-form-field>

      <mat-form-field>
        <mat-label>SKU</mat-label>
        <input matInput formControlName="sku" required>
        <mat-error *ngIf="productForm.get('sku')?.errors?.['required']">
          SKU é obrigatório
        </mat-error>
      </mat-form-field>

      <mat-form-field>
        <mat-label>Preço</mat-label>
        <input matInput type="number" formControlName="price" required>
        <mat-error *ngIf="productForm.get('price')?.errors?.['required']">
          Preço é obrigatório
        </mat-error>
        <mat-error *ngIf="productForm.get('price')?.errors?.['min']">
          Preço deve ser maior que zero
        </mat-error>
      </mat-form-field>

      <mat-form-field>
        <mat-label>Quantidade em Estoque</mat-label>
        <input matInput type="number" formControlName="stockQuantity" required>
        <mat-error *ngIf="productForm.get('stockQuantity')?.errors?.['required']">
          Quantidade é obrigatória
        </mat-error>
        <mat-error *ngIf="productForm.get('stockQuantity')?.errors?.['min']">
          Quantidade deve ser maior ou igual a zero
        </mat-error>
      </mat-form-field>

      <button mat-raised-button color="primary" type="submit" [disabled]="productForm.invalid">
        Salvar
      </button>
    </form>
  `,
  styles: [`
    form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      max-width: 400px;
      margin: 2rem auto;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    h2 {
      margin-bottom: 1rem;
      text-align: center;
    }

    mat-form-field {
      width: 100%;
    }

    button {
      margin-top: 1rem;
    }
  `]
})
export class ProductFormComponent {
  productForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private snackBar: MatSnackBar
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required]],
      sku: ['', [Validators.required]],
      price: ['', [Validators.required, Validators.min(0.01)]],
      stockQuantity: ['', [Validators.required, Validators.min(0)]]
    });
  }

  onSubmit() {
    if (this.productForm.valid) {
      this.productService.create(this.productForm.value).subscribe({
        next: (response) => {
          if (response.cod_retorno === 0) {
            this.snackBar.open('Produto criado com sucesso!', 'Fechar', {
              duration: 3000
            });
            this.productForm.reset();
          } else {
            this.snackBar.open(response.mensagem || 'Erro ao criar produto', 'Fechar', {
              duration: 3000
            });
          }
        },
        error: (error) => {
          this.snackBar.open('Erro ao criar produto', 'Fechar', {
            duration: 3000
          });
        }
      });
    }
  }
}
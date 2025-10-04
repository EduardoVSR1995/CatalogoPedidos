import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CustomerService } from '../../shared/services/customer.service';

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  template: `
    <form [formGroup]="customerForm" (ngSubmit)="onSubmit()">
      <h2>Novo Cliente</h2>

      <mat-form-field>
        <mat-label>Nome</mat-label>
        <input matInput formControlName="name" required>
        <mat-error *ngIf="customerForm.get('name')?.errors?.['required']">
          Nome é obrigatório
        </mat-error>
      </mat-form-field>

      <mat-form-field>
        <mat-label>E-mail</mat-label>
        <input matInput type="email" formControlName="email" required>
        <mat-error *ngIf="customerForm.get('email')?.errors?.['required']">
          E-mail é obrigatório
        </mat-error>
        <mat-error *ngIf="customerForm.get('email')?.errors?.['email']">
          E-mail inválido
        </mat-error>
      </mat-form-field>

      <mat-form-field>
        <mat-label>Documento</mat-label>
        <input matInput formControlName="document" required>
        <mat-error *ngIf="customerForm.get('document')?.errors?.['required']">
          Documento é obrigatório
        </mat-error>
      </mat-form-field>

      <button mat-raised-button color="primary" type="submit" [disabled]="customerForm.invalid">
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
export class CustomerFormComponent {
  customerForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService,
    private snackBar: MatSnackBar
  ) {
    this.customerForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      document: ['', [Validators.required]]
    });
  }

  onSubmit() {
    if (this.customerForm.valid) {
      this.customerService.create(this.customerForm.value).subscribe({
        next: (response) => {
          if (response.cod_retorno === 0) {
            this.snackBar.open('Cliente criado com sucesso!', 'Fechar', {
              duration: 3000
            });
            this.customerForm.reset();
          } else {
            this.snackBar.open(response.mensagem || 'Erro ao criar cliente', 'Fechar', {
              duration: 3000
            });
          }
        },
        error: (error) => {
          this.snackBar.open('Erro ao criar cliente', 'Fechar', {
            duration: 3000
          });
        }
      });
    }
  }
}
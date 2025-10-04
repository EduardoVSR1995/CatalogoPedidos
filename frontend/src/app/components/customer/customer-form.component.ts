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
  templateUrl: './customer-form.component.html',
  styleUrl: './customer-form.component.scss' 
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
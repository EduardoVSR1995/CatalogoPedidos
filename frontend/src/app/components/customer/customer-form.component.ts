import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { CustomerService } from '../../shared/services/customer.service';
import { debounceTime, distinctUntilChanged, Observable, switchMap, map, of } from 'rxjs';
import { Customer } from '../../shared/models';
import { HttpStatusCode } from '@angular/common/http';

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatAutocompleteModule,
    MatIconModule
  ],
  templateUrl: './customer-form.component.html',
  styleUrl: './customer-form.component.scss' 
})
export class CustomerFormComponent implements OnInit {
  customerForm: FormGroup;
  filteredCustomers$!: Observable<Customer[]>;
  selectedCustomer: Customer | null = null;

  constructor(
    private fb: FormBuilder,
    private customerService: CustomerService,
    private snackBar: MatSnackBar
  ) {
    this.customerForm = this.fb.group({
      search: [''],
      id: [''],
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      document: ['', [Validators.required]]
    });
  }

  ngOnInit() {
    // Configurar autocomplete para busca de clientes
    this.filteredCustomers$ = this.customerForm.get('search')!.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(value => {
        if (typeof value !== 'string' || value.length < 3) return of([]);
        return this.customerService.getPaged({
          page: 1,
          pageSize: 10,
          searchTerm: value
        }).pipe(
          map(response => response.data?.items || [])
        );
      })
    );
  }

  displayFn(customer: Customer): string {
    return customer ? customer.name : '';
  }

  selectCustomer(customer: Customer) {
    this.selectedCustomer = customer;
    this.customerForm.patchValue({
      id: customer.id,
      name: customer.name,
      email: customer.email,
      document: customer.document
    });
  }

  clearForm() {
    this.selectedCustomer = null;
    this.customerForm.reset();
  }

  onSubmit() {
    if (this.customerForm.valid) {
      const formValue = this.customerForm.value;
      const operation = this.selectedCustomer 
        ? this.customerService.update(formValue.id, formValue)
        : this.customerService.create(formValue);

      operation.subscribe({
        next: (response) => {
          this.clearForm();
        }
      });
    }
  }
}
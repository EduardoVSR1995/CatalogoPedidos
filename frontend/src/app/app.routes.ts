import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'produto',
        loadChildren: () => import('../app/components/product/product-form.component').then(m => m.ProductFormComponent),
    },
    {
        path: 'pedido',
        loadChildren: () => import('../app/components/order/order-form.component').then(m => m.OrderFormComponent),
    },
    {
        path: 'usuario',
        loadChildren: () => import('../app/components/customer/customer-form.component').then(m => m.CustomerFormComponent),
    },
    { path: '**', redirectTo: '/produto' },
];

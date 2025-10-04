import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'criar',
        children: [
            {
                path: 'produto',
                loadComponent: () => import('../app/components/product/product-form.component').then(m => m.ProductFormComponent),
            },
            {
                path: 'pedido',
                loadComponent: () => import('../app/components/order/order-form.component').then(m => m.OrderFormComponent),
            },
            {
                path: 'usuario',
                loadComponent: () => import('../app/components/customer/customer-form.component').then(m => m.CustomerFormComponent),
            },
        ]
    },
    {
        path: 'produtos',
        loadComponent: () => import('../app/components/product/product-selection.component').then(m => m.ProductSelectionComponent),
    },
    { path: '**', redirectTo: '/produtos' },
];

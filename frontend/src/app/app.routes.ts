import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/sidenav/sidenav.component').then(m => m.SidenavComponent),
        children: [
            {
                path: 'criar',
                children: [
                    {
                        path: 'produto',
                        loadComponent: () => import('./components/product/form/product-form.component').then(m => m.ProductFormComponent),
                    },
                    {
                        path: 'pedido',
                        loadComponent: () => import('./components/order/form/order-form.component').then(m => m.OrderFormComponent),
                    },
                    {
                        path: 'usuario',
                        loadComponent: () => import('./components/customer/customer-form.component').then(m => m.CustomerFormComponent),
                    },
                ]
            },
            {
                path: 'produtos',
                loadComponent: () => import('./components/product/selection/product-selection.component').then(m => m.ProductSelectionComponent),
            },
            {
                path: 'pedidos',
                loadComponent: () => import('./components/order/selection/order-selection.component').then(m => m.OrderSelectionComponent),
            },
            { path: '', redirectTo: 'produtos', pathMatch: 'full' }, 
        ]
    },
    { path: '', redirectTo: 'produtos', pathMatch: 'full' },
];

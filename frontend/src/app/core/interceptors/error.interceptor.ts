import {
    HttpErrorResponse,
    HttpEvent,
    HttpHandlerFn,
    HttpRequest
} from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export function errorInterceptor(
    request: HttpRequest<unknown>,
    next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {
    const snackBar = inject(MatSnackBar);

    return next(request).pipe(
        catchError((error: HttpErrorResponse) => {
            // Log de erro detalhado
            console.error('❌ Error Log:', {
                url: request.url,
                method: request.method,
                status: error.status,
                message: error.message,
                error: error.error
            });

            snackBar.open('Erro ao processar requisição', 'Fechar', {
                duration: 5000,
                horizontalPosition: 'right',
                verticalPosition: 'top',
                panelClass: ['error-snackbar']
            });

            return throwError(() => error);
        })
    );
}
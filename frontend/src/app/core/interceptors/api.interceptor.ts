import {
    HttpEvent,
    HttpHandlerFn,
    HttpRequest,
    HttpResponse,
    HttpStatusCode
} from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

export const sucessoInterceptor = (
    request: HttpRequest<unknown>,
    next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
    const snackBar = inject(MatSnackBar);
  
    return next(request).pipe(
        tap((value) => {
            if (!(event instanceof HttpResponse && request.method !== 'GET'))
            return;

            let message = "Sucesso ao realizar a operação";

            snackBar.open(message, 'Fechar', {
                duration: 5000,
                horizontalPosition: 'right',
                verticalPosition: 'top',
                panelClass: ['error-snackbar']
            });
        })
    );
}
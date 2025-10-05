import { isPlatformBrowser } from '@angular/common';
import {
    HttpErrorResponse,
    HttpEvent,
    HttpHandlerFn,
    HttpRequest,
    HttpStatusCode
} from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export const errorInterceptor = (
    request: HttpRequest<unknown>,
    next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
    
    const platformId = inject(PLATFORM_ID);

    if (!isPlatformBrowser(platformId)) 
            return next(request);

    const snackBar = inject(MatSnackBar);

    return next(request).pipe(
        catchError((error: HttpErrorResponse) => {
            console.error('❌ Error Log:', {
                url: request.url,
                method: request.method,
                status: error.status,
                message: error.message,
                error: error.error
            });
            let message = "Erro ao processar requisição";

            if(error.status == HttpStatusCode.Conflict || 
                error.status == HttpStatusCode.InsufficientStorage ||
                error.status == HttpStatusCode.NotAcceptable ||
                error.status == HttpStatusCode.NotFound                
                )
            {
              message = error.error.mensagem;
            }

            snackBar.open(message, 'Fechar', {
                duration: 5000,
                horizontalPosition: 'right',
                verticalPosition: 'top',
                panelClass: ['error-snackbar']
            });

            return throwError(() => error);
        })
    );
}
import { Service, inject } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { ToastService } from './ToastService';
import { AuthService } from './AuthService';

@Service()
export class AuthInterceptor implements HttpInterceptor {
  private toastService = inject(ToastService);
  private authService = inject(AuthService);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = localStorage.getItem('booklibrary_token');
    if (token) {
      req = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      });
    }

    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.authService.logout();
          this.toastService.show('Πρέπει να συνδεθείτε για αυτή την ενέργεια.', 'error');
        }
        return throwError(() => error);
      })
    );
  }
}
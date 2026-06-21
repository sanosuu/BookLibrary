import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './services/AuthInterceptor';
import { ReactiveFormsModule } from '@angular/forms';
import { App } from './app';
import { BookList } from './components/book-list/book-list';
import { BookForm } from './components/book-form/book-form';
import { SplitCamelCasePipe } from './pipes/split-camel-case-pipe';
import { Toast } from './components/toast/toast';
import { ConfirmDialog } from './components/confirm-dialog/confirm-dialog';
import { Login } from './components/login/login';

@NgModule({
  declarations: [App, BookList, BookForm, SplitCamelCasePipe, Toast, ConfirmDialog, Login],
  imports: [BrowserModule, HttpClientModule, ReactiveFormsModule],
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  ],
  bootstrap: [App],
})
export class AppModule {}

import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { App } from './app';
import { BookList } from './components/book-list/book-list';
import { BookForm } from './components/book-form/book-form';
import { SplitCamelCasePipe } from './pipes/split-camel-case-pipe';

@NgModule({
  declarations: [App, BookList, BookForm, SplitCamelCasePipe],
  imports: [BrowserModule, HttpClientModule, ReactiveFormsModule],
  providers: [provideBrowserGlobalErrorListeners()],
  bootstrap: [App],
})
export class AppModule {}

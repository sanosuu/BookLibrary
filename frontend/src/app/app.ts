import { Component } from '@angular/core';
import { Book } from './models/book.model';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App {
  selectedBook: Book | null = null;
  showModal = false;

  openCreateModal(): void {
    this.selectedBook = null;
    this.showModal = true;
  }

  openEditModal(book: Book): void {
    this.selectedBook = book;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedBook = null;
  }
}
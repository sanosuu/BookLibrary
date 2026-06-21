import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { Book } from './models/book.model';
import { AuthService } from './services/AuthService';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App implements OnInit {
  selectedBook: Book | null = null;
  showModal = false;
  showLoginModal = false;

  constructor(public authService: AuthService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.authService.onChange = () => this.cdr.detectChanges();
  }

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

  openLoginModal(): void {
    this.showLoginModal = true;
  }

  closeLoginModal(): void {
    this.showLoginModal = false;
  }

  onLoginSuccess(): void {
    this.showLoginModal = false;
  }

  logout(): void {
    this.authService.logout();
  }
}
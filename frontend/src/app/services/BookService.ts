import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book, CreateBookPayload, UpdateBookPayload } from '../models/book.model';

@Service()
export class BookService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5246/api/books';

  getBooks(status?: string): Observable<Book[]> {
    const url = status ? `${this.apiUrl}?status=${status}` : this.apiUrl;
    return this.http.get<Book[]>(url);
  }

  getBook(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.apiUrl}/${id}`);
  }

  createBook(payload: CreateBookPayload): Observable<Book> {
    return this.http.post<Book>(this.apiUrl, payload);
  }

  updateBook(id: number, payload: UpdateBookPayload): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, payload);
  }

  deleteBook(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BookService } from '../../services/BookService';
import { BookGenre, BookStatus, CreateBookPayload } from '../../models/book.model';

@Component({
  selector: 'app-book-form',
  standalone: false,
  templateUrl: './book-form.html',
  styleUrl: './book-form.css',
})
export class BookForm {
  @Output() bookSaved = new EventEmitter<void>();

  statuses: BookStatus[] = ['Available', 'CheckedOut', 'Reserved'];
  genres: BookGenre[] = ['Fiction', 'NonFiction', 'Science', 'History', 'Biography', 'Other'];

  errorMessage = '';
  form: FormGroup;

  constructor(private fb: FormBuilder, private bookService: BookService) {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(100)]],
      description: [''],
      status: ['Available', Validators.required],
      genre: ['Other', Validators.required],
      dueDate: ['']
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload: CreateBookPayload = this.form.value;

    this.bookService.createBook(payload).subscribe({
      next: () => {
        this.form.reset({ status: 'Available', genre: 'Other' });
        this.errorMessage = '';
        this.bookSaved.emit();
      },
      error: (err: any) => {
        this.errorMessage = 'Αποτυχία δημιουργίας βιβλίου.';
        console.error(err);
      }
    });
  }
}
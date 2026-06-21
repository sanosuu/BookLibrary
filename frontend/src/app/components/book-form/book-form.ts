import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { BookService } from '../../services/BookService';
import { ToastService } from '../../services/ToastService';
import { Book, BookGenre, BookStatus, CreateBookPayload } from '../../models/book.model';

function futureDateValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) {
    return null;
  }
  const selectedDate = new Date(control.value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return selectedDate < today ? { pastDate: true } : null;
}

function statusDueDateValidator(group: AbstractControl): ValidationErrors | null {
  const status = group.get('status')?.value;
  const dueDate = group.get('dueDate')?.value;

  if (status === 'Available' && dueDate) {
    return { dueDateNotAllowed: true };
  }
  if (status === 'CheckedOut' && !dueDate) {
    return { dueDateRequired: true };
  }
  return null;
}

@Component({
  selector: 'app-book-form',
  standalone: false,
  templateUrl: './book-form.html',
  styleUrl: './book-form.css',
})
export class BookForm implements OnChanges {
  @Input() bookToEdit: Book | null = null;
  @Output() bookSaved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  statuses: BookStatus[] = ['Available', 'CheckedOut', 'Reserved'];
  genres: BookGenre[] = ['Fiction', 'NonFiction', 'Science', 'History', 'Biography', 'Other'];

  errorMessage = '';
  saving = false;
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private bookService: BookService,
    private toastService: ToastService
  ) {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(100)]],
      description: [''],
      status: ['Available', Validators.required],
      genre: ['Other', Validators.required],
      dueDate: ['', [futureDateValidator]],
      coverImageUrl: ['']
    }, { validators: statusDueDateValidator });

    this.updateDueDateAvailability(this.form.get('status')?.value);

    this.form.get('status')?.valueChanges.subscribe((status: string) => {
      this.updateDueDateAvailability(status);
    });
  }

  private updateDueDateAvailability(status: string): void {
    const dueDateControl = this.form.get('dueDate');
    if (status === 'Available') {
      dueDateControl?.setValue('');
      dueDateControl?.disable();
    } else {
      dueDateControl?.enable();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['bookToEdit']) {
      if (this.bookToEdit) {
        this.form.patchValue({
          title: this.bookToEdit.title,
          description: this.bookToEdit.description ?? '',
          status: this.bookToEdit.status,
          genre: this.bookToEdit.genre,
          dueDate: this.bookToEdit.dueDate ? this.bookToEdit.dueDate.substring(0, 10) : '',
          coverImageUrl: this.bookToEdit.coverImageUrl ?? ''
        });
      } else {
        this.form.reset({ status: 'Available', genre: 'Other' });
      }
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    const raw = this.form.getRawValue();
    const payload: CreateBookPayload = {
      ...raw,
      dueDate: raw.dueDate ? raw.dueDate : undefined,
      coverImageUrl: raw.coverImageUrl ? raw.coverImageUrl : undefined
    };

    if (this.bookToEdit) {
      this.bookService.updateBook(this.bookToEdit.id, payload).subscribe({
        next: () => {
          this.saving = false;
          this.errorMessage = '';
          this.toastService.show(`Το βιβλίο "${payload.title}" ενημερώθηκε.`, 'success');
          this.bookSaved.emit();
        },
        error: (err: any) => {
          this.saving = false;
          this.errorMessage = 'Αποτυχία ενημέρωσης βιβλίου.';
          this.toastService.show('Αποτυχία ενημέρωσης βιβλίου.', 'error');
          console.error(err);
        }
      });
    } else {
      this.bookService.createBook(payload).subscribe({
        next: () => {
          this.saving = false;
          this.form.reset({ status: 'Available', genre: 'Other' });
          this.errorMessage = '';
          this.toastService.show(`Το βιβλίο "${payload.title}" δημιουργήθηκε.`, 'success');
          this.bookSaved.emit();
        },
        error: (err: any) => {
          this.saving = false;
          this.errorMessage = 'Αποτυχία δημιουργίας βιβλίου.';
          this.toastService.show('Αποτυχία δημιουργίας βιβλίου.', 'error');
          console.error(err);
        }
      });
    }
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
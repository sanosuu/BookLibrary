import { Component, OnInit, ChangeDetectorRef, EventEmitter, Output } from '@angular/core';
import { BookService } from '../../services/BookService';
import { ToastService } from '../../services/ToastService';
import { ConfirmService } from '../../services/ConfirmService';
import { Book, BookGenre, BookStatus } from '../../models/book.model';
import { AuthService } from '../../services/AuthService';

type SortOption = 'status' | 'title' | 'genre' | 'dueDate';

@Component({
  selector: 'app-book-list',
  standalone: false,
  templateUrl: './book-list.html',
  styleUrl: './book-list.css',
})
export class BookList implements OnInit {
  @Output() editRequested = new EventEmitter<Book>();

  books: Book[] = [];
  errorMessage = '';
  loading = false;
  statusFilter: BookStatus | '' = '';
  statuses: BookStatus[] = ['Available', 'CheckedOut', 'Reserved'];
  genres: BookGenre[] = ['Fiction', 'NonFiction', 'Science', 'History', 'Biography', 'Other'];
  genreFilter: BookGenre | '' = '';
  viewMode: 'table' | 'grid' = 'table';
  sortBy: SortOption = 'title';
  sortDirection: 'asc' | 'desc' = 'asc';
  enlargedImageUrl: string | null = null;
  selectedBookDetails: Book | null = null;
  searchTerm = '';
  selectedBookIds = new Set<number>();
  bulkDueDate = '';
  multiSelectMode = false;

constructor(
    private bookService: BookService,
    private toastService: ToastService,
    private confirmService: ConfirmService,
    public authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

ngOnInit(): void {
    this.loadBooks();
    this.authService.onChange(() => this.cdr.detectChanges());
  }

  get filteredBooks(): Book[] {
    let result = this.books;

    if (this.statusFilter) {
      result = result.filter(b => b.status === this.statusFilter);
    }
    if (this.genreFilter) {
      result = result.filter(b => b.genre === this.genreFilter);
    }
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.trim().toLowerCase();
      result = result.filter(b => b.title.toLowerCase().includes(term));
    }

    return result;
  }

  get totalCount(): number { return this.books.length; }
  get availableCount(): number { return this.books.filter(b => b.status === 'Available').length; }
  get checkedOutCount(): number { return this.books.filter(b => b.status === 'CheckedOut').length; }
  get reservedCount(): number { return this.books.filter(b => b.status === 'Reserved').length; }

  get showBulkSelection(): boolean {
    return this.statusFilter === 'CheckedOut' || this.statusFilter === 'Available' || this.statusFilter === 'Reserved';
  }

  get showDueDateColumn(): boolean {
    return this.statusFilter !== 'Available' && this.statusFilter !== 'Reserved';
  }

  onStatCardClick(status: BookStatus | ''): void {
    this.statusFilter = status;
    this.selectedBookIds.clear();
    this.bulkDueDate = '';
    if (!this.showBulkSelection) {
      this.multiSelectMode = false;
    }
  }

  onSearchChange(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
  }

  onGenreFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.genreFilter = value as BookGenre | '';
  }

  onBulkDueDateChange(event: Event): void {
    this.bulkDueDate = (event.target as HTMLInputElement).value;
  }

  onSortColumnClick(column: SortOption): void {
    if (this.sortBy === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortDirection = 'asc';
    }
    this.sortBooks();
    this.cdr.detectChanges();
  }

  loadBooks(): void {
    this.loading = true;
    this.bookService.getBooks().subscribe({
      next: (data) => {
        this.books = data;
        this.sortBooks();
        this.errorMessage = '';
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.errorMessage = 'Αποτυχία φόρτωσης βιβλίων.';
        this.loading = false;
        this.cdr.detectChanges();
        console.error(err);
      }
    });
  }

  sortBooks(): void {
    const direction = this.sortDirection === 'asc' ? 1 : -1;
    this.books.sort((a, b) => {
      let result = 0;
      switch (this.sortBy) {
        case 'status': result = a.status.localeCompare(b.status); break;
        case 'genre': result = a.genre.localeCompare(b.genre); break;
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) result = 0;
          else if (!a.dueDate) result = 1;
          else if (!b.dueDate) result = -1;
          else result = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          break;
        default: result = a.title.localeCompare(b.title);
      }
      return result * direction;
    });
  }

  onEdit(book: Book): void {
    this.editRequested.emit(book);
  }

  onDelete(id: number): void {
    const book = this.books.find(b => b.id === id);
    if (!book) {
      return;
    }

    this.books = this.books.filter(b => b.id !== id);
    this.cdr.detectChanges();

    let undone = false;

    this.toastService.show(
      `Το βιβλίο "${book.title}" διαγράφηκε.`,
      'info',
      'Αναίρεση',
      () => {
        undone = true;
        this.books.push(book);
        this.sortBooks();
        this.cdr.detectChanges();
      },
      5000
    );

    setTimeout(() => {
      if (!undone) {
        this.bookService.deleteBook(id).subscribe({
          error: (err: any) => {
            console.error(err);
            this.toastService.show('Σφάλμα κατά τη διαγραφή.', 'error');
          }
        });
      }
    }, 5000);
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  openImagePreview(url: string): void {
    this.enlargedImageUrl = url;
  }

  closeImagePreview(): void {
    this.enlargedImageUrl = null;
  }

  openDetails(book: Book): void {
    this.selectedBookDetails = book;
  }

  closeDetails(): void {
    this.selectedBookDetails = null;
  }

  toggleSelection(id: number): void {
    if (this.selectedBookIds.has(id)) {
      this.selectedBookIds.delete(id);
    } else {
      this.selectedBookIds.add(id);
    }
  }

  isSelected(id: number): boolean {
    return this.selectedBookIds.has(id);
  }

  toggleSelectAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      this.filteredBooks.forEach(b => this.selectedBookIds.add(b.id));
    } else {
      this.selectedBookIds.clear();
    }
  }

  toggleMultiSelectMode(): void {
    this.multiSelectMode = !this.multiSelectMode;
    if (!this.multiSelectMode) {
      this.selectedBookIds.clear();
    }
  }

  onCardClick(book: Book): void {
    if (this.multiSelectMode) {
      this.toggleSelection(book.id);
    } else {
      this.openDetails(book);
    }
  }

  async bulkReturn(): Promise<void> {
    const count = this.selectedBookIds.size;
    if (count === 0) return;
    const message = count === 1 ? 'Να επιστραφεί 1 βιβλίο;' : `Να επιστραφούν ${count} βιβλία;`;
    const confirmed = await this.confirmService.ask(message);
    if (!confirmed) return;
    this.bulkUpdateStatus('Available', undefined, 'επιστράφηκαν');
  }

  async bulkCheckOut(): Promise<void> {
    const count = this.selectedBookIds.size;
    if (count === 0) return;
    if (!this.bulkDueDate) {
      this.toastService.show('Επιλέξτε ημερομηνία επιστροφής πριν συνεχίσετε.', 'error');
      return;
    }
    if (this.bulkDueDate < this.todayString) {
      this.toastService.show('Η ημερομηνία δεν μπορεί να είναι στο παρελθόν.', 'error');
      return;
    }
    const message = count === 1 ? 'Να δανειστεί 1 βιβλίο;' : `Να δανειστούν ${count} βιβλία;`;
    const confirmed = await this.confirmService.ask(message);
    if (!confirmed) return;
    this.bulkUpdateStatus('CheckedOut', this.bulkDueDate, 'δανείστηκαν');
  }

  async bulkReserve(): Promise<void> {
    const count = this.selectedBookIds.size;
    if (count === 0) return;
    const message = count === 1 ? 'Να γίνει κράτηση για 1 βιβλίο;' : `Να γίνει κράτηση για ${count} βιβλία;`;
    const confirmed = await this.confirmService.ask(message);
    if (!confirmed) return;
    this.bulkUpdateStatus('Reserved', undefined, 'κρατήθηκαν');
  }

  get todayString(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private bulkUpdateStatus(newStatus: BookStatus, dueDate: string | undefined, verb: string): void {
    const idsToUpdate = Array.from(this.selectedBookIds);
    let completed = 0;
    let failed = 0;

    idsToUpdate.forEach(id => {
      const book = this.books.find(b => b.id === id);
      if (!book) {
        completed++;
        return;
      }

      const payload = {
        title: book.title,
        description: book.description,
        status: newStatus,
        genre: book.genre,
        dueDate: dueDate,
        coverImageUrl: book.coverImageUrl
      };
      

      this.bookService.updateBook(id, payload).subscribe({
        next: () => {
          completed++;
          if (completed + failed === idsToUpdate.length) {
            this.selectedBookIds.clear();
            this.bulkDueDate = '';
            this.loadBooks();
            this.toastService.show(`${completed} βιβλία ${verb} επιτυχώς.`, 'success');
          }
        },
        error: (err: any) => {
          failed++;
          console.error(err);
          if (completed + failed === idsToUpdate.length) {
            this.selectedBookIds.clear();
            this.bulkDueDate = '';
            this.loadBooks();
          }
        }
      });
    });
  }
}
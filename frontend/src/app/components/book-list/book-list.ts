import { Component, OnInit, ChangeDetectorRef, EventEmitter, Output } from '@angular/core';
import { BookService } from '../../services/BookService';
import { Book, BookGenre, BookStatus } from '../../models/book.model';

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

  constructor(private bookService: BookService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.loadBooks();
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

  get totalCount(): number {
    return this.books.length;
  }

  get availableCount(): number {
    return this.books.filter(b => b.status === 'Available').length;
  }

  get checkedOutCount(): number {
    return this.books.filter(b => b.status === 'CheckedOut').length;
  }

  get reservedCount(): number {
    return this.books.filter(b => b.status === 'Reserved').length;
  }

  get showBulkSelection(): boolean {
    return this.statusFilter === 'CheckedOut' || this.statusFilter === 'Available' || this.statusFilter === 'Reserved';
  }

  onSearchChange(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
  }

  onFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.statusFilter = value as BookStatus | '';
    this.selectedBookIds.clear();
    this.bulkDueDate = '';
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
        case 'status':
          result = a.status.localeCompare(b.status);
          break;
        case 'genre':
          result = a.genre.localeCompare(b.genre);
          break;
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) result = 0;
          else if (!a.dueDate) result = 1;
          else if (!b.dueDate) result = -1;
          else result = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          break;
        default:
          result = a.title.localeCompare(b.title);
      }
      return result * direction;
    });
  }

  onEdit(book: Book): void {
    this.editRequested.emit(book);
  }

  onDelete(id: number): void {
    const confirmed = confirm('Είσαι σίγουρος ότι θέλεις να διαγράψεις αυτό το βιβλίο;');
    if (!confirmed) {
      return;
    }
    this.bookService.deleteBook(id).subscribe({
      next: () => {
        this.loadBooks();
      },
      error: (err: any) => {
        this.errorMessage = 'Αποτυχία διαγραφής βιβλίου.';
        this.cdr.detectChanges();
        console.error(err);
      }
    });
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

multiSelectMode = false;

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

  bulkReturn(): void {
    const count = this.selectedBookIds.size;
    if (count === 0) return;
    const message = count === 1 ? 'Να επιστραφεί 1 βιβλίο;' : `Να επιστραφούν ${count} βιβλία;`;
    if (!confirm(message)) return;
    this.bulkUpdateStatus('Available', undefined);
  }

  bulkCheckOut(): void {
    const count = this.selectedBookIds.size;
    if (count === 0) return;
    if (!this.bulkDueDate) {
      alert('Επιλέξτε ημερομηνία επιστροφής πριν συνεχίσετε.');
      return;
    }
    const message = count === 1 ? 'Να δανειστεί 1 βιβλίο;' : `Να δανειστούν ${count} βιβλία;`;
    if (!confirm(message)) return;
    this.bulkUpdateStatus('CheckedOut', this.bulkDueDate);
  }

  bulkReserve(): void {
    const count = this.selectedBookIds.size;
    if (count === 0) return;
    const message = count === 1 ? 'Να γίνει κράτηση για 1 βιβλίο;' : `Να γίνει κράτηση για ${count} βιβλία;`;
    if (!confirm(message)) return;
    this.bulkUpdateStatus('Reserved', undefined);
  }

  onStatCardClick(status: BookStatus | ''): void {
    this.statusFilter = status;
    this.selectedBookIds.clear();
    this.bulkDueDate = '';
  }

get showDueDateColumn(): boolean {
    return this.statusFilter !== 'Available' && this.statusFilter !== 'Reserved';
  }

  private bulkUpdateStatus(newStatus: BookStatus, dueDate: string | undefined): void {
    const idsToUpdate = Array.from(this.selectedBookIds);
    let completed = 0;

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
          if (completed === idsToUpdate.length) {
            this.selectedBookIds.clear();
            this.bulkDueDate = '';
            this.loadBooks();
          }
        },
        error: (err: any) => {
          completed++;
          console.error(err);
          if (completed === idsToUpdate.length) {
            this.selectedBookIds.clear();
            this.loadBooks();
          }
        }
      });
    });
  }
}
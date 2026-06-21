export type BookStatus = 'Available' | 'CheckedOut' | 'Reserved';
export type BookGenre = 'Fiction' | 'NonFiction' | 'Science' | 'History' | 'Biography' | 'Other';

export interface Book {
  id: number;
  title: string;
  description?: string;
  status: BookStatus;
  genre: BookGenre;
  dueDate?: string;
  createdAt: string;
  coverImageUrl?: string;
}

export interface CreateBookPayload {
  title: string;
  description?: string;
  status: BookStatus;
  genre: BookGenre;
  dueDate?: string;
  coverImageUrl?: string;
}

export interface UpdateBookPayload {
  title: string;
  description?: string;
  status: BookStatus;
  genre: BookGenre;
  dueDate?: string;
  coverImageUrl?: string;
}
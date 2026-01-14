import { Injectable, signal } from '@angular/core';
import { Book, BookCopy } from '../models/types';

@Injectable({
  providedIn: 'root'
})
export class BookService {
  private readonly BOOKS_KEY = 'library_books';
  private readonly COPIES_KEY = 'library_copies';

  private booksSignal = signal<Book[]>(this.loadBooks());
  private copiesSignal = signal<BookCopy[]>(this.loadCopies());

  books = this.booksSignal.asReadonly();
  copies = this.copiesSignal.asReadonly();

  addBook(book: Book) {
    const updated = [...this.booksSignal(), { ...book, id: crypto.randomUUID() }];
    this.saveBooks(updated);
  }

  addBooks(books: Book[]) {
    const currentBooks = this.booksSignal();
    const newBooks = books.map(book => ({
      ...book,
      id: crypto.randomUUID()
    }));
    this.saveBooks([...currentBooks, ...newBooks]);
  }

  updateBook(updatedBook: Book) {
    const updated = this.booksSignal().map(b => b.id === updatedBook.id ? updatedBook : b);
    this.saveBooks(updated);
  }

  deleteBook(id: string) {
    const updatedBooks = this.booksSignal().filter(b => b.id !== id);
    const updatedCopies = this.copiesSignal().filter(c => c.bookId !== id);
    this.saveBooks(updatedBooks);
    this.saveCopies(updatedCopies);
  }

  addCopy(copy: Partial<BookCopy>) {
    const updated = [...this.copiesSignal(), { ...copy, id: crypto.randomUUID() } as BookCopy];
    this.saveCopies(updated);
  }

  getCopiesByBookId(bookId: string) {
    return this.copiesSignal().filter(c => c.bookId === bookId);
  }

  deleteCopy(id: string) {
    const updated = this.copiesSignal().filter(c => c.id !== id);
    this.saveCopies(updated);
  }

  private loadBooks(): Book[] {
    const stored = localStorage.getItem(this.BOOKS_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  private saveBooks(books: Book[]) {
    localStorage.setItem(this.BOOKS_KEY, JSON.stringify(books));
    this.booksSignal.set(books);
  }

  private loadCopies(): BookCopy[] {
    const stored = localStorage.getItem(this.COPIES_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  private saveCopies(copies: BookCopy[]) {
    localStorage.setItem(this.COPIES_KEY, JSON.stringify(copies));
    this.copiesSignal.set(copies);
  }
}

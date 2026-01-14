export type UserRole = 'admin' | 'student';

export interface User {
  id: string;
  fullName: string;
  firstLastname: string;
  secondLastname: string;
  dni: string;
  gmail: string;
  password?: string;
  joinDate: string;
  role: UserRole;
}

export interface Book {
  id: string;
  bookTitle: string;
  author: string;
  publicationYear: number;
  isbn: string;
}

export interface BookCopy {
  id: string;
  bookId: string;
  numberCopy: string;
}

export interface Loan {
  id: string;
  bookId: string;
  copyId: string;
  userId: string;
  loanDate: string;
  dueDate: string;
  returnDate?: string;
}

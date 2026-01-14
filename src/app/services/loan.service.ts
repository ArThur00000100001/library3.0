import { Injectable, signal } from '@angular/core';
import { Loan } from '../models/types';

@Injectable({
  providedIn: 'root'
})
export class LoanService {
  private readonly STORAGE_KEY = 'library_loans';
  private loansSignal = signal<Loan[]>(this.loadLoans());

  loans = this.loansSignal.asReadonly();

  addLoan(loan: Partial<Loan>) {
    const updated = [
      ...this.loansSignal(),
      { ...loan, id: crypto.randomUUID(), loanDate: new Date().toISOString() } as Loan
    ];
    this.saveLoans(updated);
  }

  updateLoan(updatedLoan: Loan) {
    const updated = this.loansSignal().map(l => l.id === updatedLoan.id ? updatedLoan : l);
    this.saveLoans(updated);
  }

  deleteLoan(id: string) {
    const updated = this.loansSignal().filter(l => l.id !== id);
    this.saveLoans(updated);
  }

  private loadLoans(): Loan[] {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  private saveLoans(loans: Loan[]) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(loans));
    this.loansSignal.set(loans);
  }
}

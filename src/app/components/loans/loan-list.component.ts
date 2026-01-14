import { Component, inject, TemplateRef, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbModal, NgbTypeaheadModule } from '@ng-bootstrap/ng-bootstrap';
import { LoanService } from '../../services/loan.service';
import { BookService } from '../../services/book.service';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { Book, User, Loan, BookCopy } from '../../models/types';
import { Observable, OperatorFunction } from 'rxjs';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-loans',
  imports: [ReactiveFormsModule, NgbTypeaheadModule, DatePipe],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="fw-bold"><i class="bi bi-clock-history me-2"></i>{{ authService.isAdmin() ? 'Gestión de Préstamos' : 'Mis Préstamos' }}</h2>
      @if (authService.isAdmin()) {
        <button class="btn btn-primary" (click)="openLoanModal(loanModal)">
          <i class="bi bi-plus-circle me-1"></i> Nuevo Préstamo
        </button>
      }
    </div>

    <div class="card shadow-sm border-0">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="bg-light text-muted">
            <tr>
              <th>Libro</th>
              @if (authService.isAdmin()) { <th>Usuario</th> }
              <th>Fecha Préstamo</th>
              <th>Fecha Venc.</th>
              <th>Estado</th>
              @if (authService.isAdmin()) {
                <th class="text-end">Acciones</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (loan of filteredLoans(); track loan.id) {
              <tr>
                <td>{{ getBookTitle(loan.bookId) }} ({{ getCopyNumber(loan.copyId) }})</td>
                @if (authService.isAdmin()) { <td>{{ getUserName(loan.userId) }}</td> }
                <td>{{ loan.loanDate | date:'dd/MM/yyyy' }}</td>
                <td>{{ loan.dueDate | date:'dd/MM/yyyy' }}</td>
                <td>
                  @if (loan.returnDate) {
                    <span class="badge bg-success">Devuelto el {{ loan.returnDate | date:'dd/MM/yyyy' }}</span>
                  } @else {
                    <span class="badge bg-warning">Activo</span>
                  }
                </td>
                @if (authService.isAdmin()) {
                  <td class="text-end">
                    <button class="btn btn-outline-secondary btn-sm me-1" (click)="editLoan(loan, editLoanModal)" title="Editar">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-outline-danger btn-sm" (click)="deleteLoan(loan.id)" title="Eliminar">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                }
              </tr>
            } @empty {
              <tr>
                <td [attr.colspan]="authService.isAdmin() ? 6 : 4" class="text-center py-4 text-muted">No hay préstamos registrados.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modals -->
    <!-- Modal Nuevo Préstamo -->
    <ng-template #loanModal let-modal>
      <div class="modal-header bg-primary text-white">
        <h4 class="modal-title">Crear Nuevo Préstamo</h4>
        <button type="button" class="btn-close btn-close-white" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body">
        <form [formGroup]="loanForm">
          <div class="mb-3 position-relative">
            <label class="form-label">Buscar Título del Libro</label>
            <input 
              type="text" 
              class="form-control" 
              formControlName="bookSearch"
              [ngbTypeahead]="searchBook"
              [resultFormatter]="bookFormatter"
              [inputFormatter]="bookFormatter"
              (selectItem)="onBookSelect($event)"
              placeholder="Escribe el nombre del libro..."
            >
          </div>

          @if (selectedBookForLoan()) {
            <div class="alert alert-info py-2 d-flex justify-content-between align-items-center">
              <span><strong>Seleccionado:</strong> {{ selectedBookForLoan()?.bookTitle }}</span>
              <div class="d-flex align-items-center gap-2">
                <label class="mb-0 small">Copia:</label>
                <select class="form-select form-select-sm" formControlName="copyId" style="width: auto;">
                  <option value="">Seleccionar Copia</option>
                  @for (copy of availableCopies(); track copy.id) {
                    <option [value]="copy.id">{{ copy.numberCopy }}</option>
                  }
                </select>
              </div>
            </div>
          }

          <div class="mb-3">
            <label class="form-label">Buscar Usuario (Nombre o Email)</label>
            <input 
              type="text" 
              class="form-control" 
              formControlName="userSearch"
              [ngbTypeahead]="searchUser"
              [resultFormatter]="userFormatter"
              [inputFormatter]="userFormatter"
              (selectItem)="onUserSelect($event)"
              placeholder="Escribe el nombre del usuario..."
            >
            @if (selectedUserForLoan()) {
              <div class="mt-1 small text-success">
                <i class="bi bi-check-circle-fill me-1"></i> Usuario seleccionado: {{ selectedUserForLoan()?.fullName }}
              </div>
            }
          </div>

          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">Fecha Préstamo (Auto)</label>
              <input type="text" class="form-control bg-light" [value]="today | date:'dd/MM/yyyy'" readonly>
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Fecha de Vencimiento</label>
              <input type="date" class="form-control" formControlName="dueDate">
            </div>
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline-secondary" (click)="modal.dismiss()">Cancelar</button>
        <button type="button" class="btn btn-primary" [disabled]="loanForm.invalid || !selectedBookForLoan() || !selectedUserForLoan()" (click)="saveLoan(modal)">
          Crear Préstamo
        </button>
      </div>
    </ng-template>

    <!-- Modal Editar Préstamo -->
    <ng-template #editLoanModal let-modal>
      <div class="modal-header bg-secondary text-white">
        <h4 class="modal-title">Editar Préstamo / Devolución</h4>
        <button type="button" class="btn-close btn-close-white" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body">
        <div class="mb-3">
          <label class="form-label text-muted">Libro</label>
          <div class="fw-bold">{{ getBookTitle(editingLoan?.bookId || '') }}</div>
        </div>
        <div class="mb-3">
          <label class="form-label text-muted">Usuario</label>
          <div class="fw-bold">{{ getUserName(editingLoan?.userId || '') }}</div>
        </div>
        <hr>
        <form [formGroup]="editLoanForm">
          <div class="mb-3">
            <label class="form-label">Fecha de Devolución</label>
            <input type="date" class="form-control" formControlName="returnDate">
            <div class="form-text">Dejar en blanco si aún no ha sido devuelto.</div>
          </div>
          <div class="mb-3">
            <label class="form-label">Fecha de Vencimiento</label>
            <input type="date" class="form-control" formControlName="dueDate">
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline-secondary" (click)="modal.dismiss()">Cancelar</button>
        <button type="button" class="btn btn-success text-white" (click)="updateLoan(modal)">
          Actualizar Préstamo
        </button>
      </div>
    </ng-template>
  `
})
export class LoanListComponent {
  loanService = inject(LoanService);
  bookService = inject(BookService);
  userService = inject(UserService);
  authService = inject(AuthService);
  private modalService = inject(NgbModal);
  private fb = inject(FormBuilder);

  today = new Date().toISOString();
  selectedBookForLoan = signal<Book | null>(null);
  selectedUserForLoan = signal<User | null>(null);

  filteredLoans = computed(() => {
    const allLoans = this.loanService.loans();
    if (this.authService.isAdmin()) {
      return allLoans;
    } else {
      const studentId = this.authService.currentUser()?.id;
      return allLoans.filter(l => l.userId === studentId);
    }
  });

  availableCopies = computed(() => {
    const bookId = this.selectedBookForLoan()?.id;
    if (!bookId) return [];
    const allCopies = this.bookService.getCopiesByBookId(bookId);
    const activeLoans = this.loanService.loans().filter(l => !l.returnDate);
    return allCopies.filter(copy => !activeLoans.some(loan => loan.copyId === copy.id));
  });

  loanForm = this.fb.group({
    bookSearch: [''],
    userSearch: [''],
    bookId: ['', Validators.required],
    userId: ['', Validators.required],
    copyId: ['', Validators.required],
    dueDate: ['', Validators.required]
  });

  editLoanForm = this.fb.group({
    returnDate: [''],
    dueDate: ['']
  });

  editingLoan: Loan | null = null;

  bookFormatter = (x: Book) => x.bookTitle;
  userFormatter = (x: User) => x.fullName;

  searchBook: OperatorFunction<string, readonly Book[]> = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      map(term => term.length < 2 ? []
        : this.bookService.books().filter(v => v.bookTitle.toLowerCase().indexOf(term.toLowerCase()) > -1).slice(0, 10))
    );

  searchUser: OperatorFunction<string, readonly User[]> = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      map(term => term.length < 2 ? []
        : this.userService.users().filter(v => 
            v.fullName.toLowerCase().indexOf(term.toLowerCase()) > -1 || 
            v.gmail.toLowerCase().indexOf(term.toLowerCase()) > -1
          ).slice(0, 10))
    );

  onBookSelect(event: any) {
    const book = event.item as Book;
    this.selectedBookForLoan.set(book);
    this.loanForm.patchValue({ bookId: book.id, bookSearch: book.bookTitle });
  }

  onUserSelect(event: any) {
    const user = event.item as User;
    this.selectedUserForLoan.set(user);
    this.loanForm.patchValue({ userId: user.id, userSearch: user.fullName });
  }

  getBookTitle(id: string) {
    return this.bookService.books().find(b => b.id === id)?.bookTitle || 'Libro Desconocido';
  }

  getUserName(id: string) {
    return this.userService.users().find(u => u.id === id)?.fullName || 'Usuario Desconocido';
  }

  getCopyNumber(id: string) {
    return this.bookService.copies().find(c => c.id === id)?.numberCopy || 'N/A';
  }

  openLoanModal(content: TemplateRef<any>) {
    this.selectedBookForLoan.set(null);
    this.selectedUserForLoan.set(null);
    this.loanForm.reset();
    this.modalService.open(content, { centered: true, size: 'lg' });
  }

  saveLoan(modal: any) {
    if (this.loanForm.valid) {
      const { bookId, userId, copyId, dueDate } = this.loanForm.value;
      this.loanService.addLoan({
        bookId: bookId!,
        userId: userId!,
        copyId: copyId!,
        dueDate: dueDate!,
        loanDate: new Date().toISOString()
      });
      modal.close();
    }
  }

  editLoan(loan: Loan, content: TemplateRef<any>) {
    this.editingLoan = loan;
    this.editLoanForm.patchValue({
      returnDate: loan.returnDate ? loan.returnDate.split('T')[0] : '',
      dueDate: loan.dueDate.split('T')[0]
    });
    this.modalService.open(content, { centered: true });
  }

  updateLoan(modal: any) {
    if (this.editingLoan) {
      const { returnDate, dueDate } = this.editLoanForm.value;
      this.loanService.updateLoan({
        ...this.editingLoan,
        returnDate: returnDate || undefined,
        dueDate: dueDate!
      });
      modal.close();
    }
  }

  deleteLoan(id: string) {
    if (confirm('¿Estás seguro de eliminar este préstamo?')) {
      this.loanService.deleteLoan(id);
    }
  }
}

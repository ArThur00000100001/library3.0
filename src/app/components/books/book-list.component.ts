import { Component, inject, TemplateRef } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BookService } from '../../services/book.service';
import { AuthService } from '../../services/auth.service';
import { ExcelImportService } from '../../services/excel-import.service';
import { Book, BookCopy } from '../../models/types';

@Component({
  selector: 'app-books',
  imports: [ReactiveFormsModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="fw-bold"><i class="bi bi-journal-bookmark me-2"></i>Gestión de Libros</h2>
      @if (authService.isAdmin()) {
        <div class="d-flex gap-2">
          <input type="file" #fileInput (change)="onFileChange($event)" accept=".xlsx, .xls" style="display: none">
          <button class="btn btn-outline-success" (click)="fileInput.click()">
            <i class="bi bi-file-earmark-excel me-1"></i> Importar Excel
          </button>
          <button class="btn btn-primary" (click)="openBookModal(bookModal)">
            <i class="bi bi-plus-lg me-1"></i> Nuevo Libro
          </button>
        </div>
      }
    </div>

    <div class="card shadow-sm border-0 mb-4">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="bg-light text-muted">
            <tr>
              <th>Título</th>
              <th>Autor</th>
              <th>Año</th>
              <th>ISBN</th>
              <th>Copias</th>
              @if (authService.isAdmin()) {
                <th class="text-end">Acciones</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (book of bookService.books(); track book.id) {
              <tr>
                <td><div class="fw-bold">{{ book.bookTitle }}</div></td>
                <td>{{ book.author }}</td>
                <td>{{ book.publicationYear }}</td>
                <td><code>{{ book.isbn }}</code></td>
                <td>
                  <button class="btn btn-link btn-sm p-0" (click)="openManageCopiesModal(book, manageCopiesModal)" title="Gestionar Copias">
                    <span class="badge bg-secondary">
                      {{ bookService.getCopiesByBookId(book.id).length }}
                    </span>
                  </button>
                </td>
                @if (authService.isAdmin()) {
                  <td class="text-end">
                    <button class="btn btn-outline-info btn-sm me-1" (click)="openCopyModal(book, copyModal)" title="Agregar Copia">
                      <i class="bi bi-plus-square"></i>
                    </button>
                    <button class="btn btn-outline-secondary btn-sm me-1" (click)="editBook(book, bookModal)" title="Editar">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-outline-danger btn-sm" (click)="deleteBook(book.id)" title="Eliminar">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                }
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="text-center py-4 text-muted">No se encontraron libros.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Formulario Libro -->
    <ng-template #bookModal let-modal>
      <div class="modal-header bg-primary text-white">
        <h4 class="modal-title">{{ editingBook ? 'Editar Libro' : 'Nuevo Libro' }}</h4>
        <button type="button" class="btn-close btn-close-white" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body">
        <form [formGroup]="bookForm">
          <div class="mb-3">
            <label class="form-label">Título del Libro</label>
            <input type="text" class="form-control" formControlName="bookTitle">
          </div>
          <div class="mb-3">
            <label class="form-label">Autor</label>
            <input type="text" class="form-control" formControlName="author">
          </div>
          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">Año de Publicación</label>
              <input type="number" class="form-control" formControlName="publicationYear">
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">ISBN</label>
              <input type="text" class="form-control" formControlName="isbn">
            </div>
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline-secondary" (click)="modal.dismiss()">Cancelar</button>
        <button type="button" class="btn btn-primary" [disabled]="bookForm.invalid" (click)="saveBook(modal)">
          {{ editingBook ? 'Actualizar' : 'Guardar' }}
        </button>
      </div>
    </ng-template>

    <!-- Modal Formulario Copia -->
    <ng-template #copyModal let-modal>
      <div class="modal-header bg-info text-white">
        <h4 class="modal-title">Crear Copia</h4>
        <button type="button" class="btn-close btn-close-white" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body">
        <form [formGroup]="copyForm">
          <div class="mb-3">
            <label class="form-label">ID Libro (Auto)</label>
            <input type="text" class="form-control bg-light" formControlName="bookId" readonly>
          </div>
          <div class="mb-3">
            <label class="form-label">Título</label>
            <input type="text" class="form-control bg-light" [value]="selectedBook?.bookTitle" readonly>
          </div>
          <div class="mb-3">
            <label class="form-label">Número de Copia (Ej: C-001)</label>
            <input type="text" class="form-control" formControlName="numberCopy" placeholder="Ej: C-001">
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline-secondary" (click)="modal.dismiss()">Cancelar</button>
        <button type="button" class="btn btn-info text-white" [disabled]="copyForm.invalid" (click)="saveCopy(modal)">
          Crear Copia
        </button>
      </div>
    </ng-template>

    <!-- Modal Gestionar Copias -->
    <ng-template #manageCopiesModal let-modal>
      <div class="modal-header bg-secondary text-white">
        <h4 class="modal-title">Copias: {{ selectedBook?.bookTitle }}</h4>
        <button type="button" class="btn-close btn-close-white" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body">
        <table class="table table-sm">
          <thead>
            <tr>
              <th>Número de Copia</th>
              <th class="text-end">Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (copy of bookService.getCopiesByBookId(selectedBook?.id || ''); track copy.id) {
              <tr>
                <td>{{ copy.numberCopy }}</td>
                <td class="text-end">
                  @if (authService.isAdmin()) {
                    <button class="btn btn-outline-danger btn-sm" (click)="deleteCopy(copy.id)">
                      <i class="bi bi-trash"></i>
                    </button>
                  }
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="2" class="text-center text-muted">No se encontraron copias.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="modal.dismiss()">Cerrar</button>
      </div>
    </ng-template>
  `
})
export class BookListComponent {
  bookService = inject(BookService);
  authService = inject(AuthService);
  private excelService = inject(ExcelImportService);
  private modalService = inject(NgbModal);
  private fb = inject(FormBuilder);

  bookForm = this.fb.group({
    bookTitle: ['', Validators.required],
    author: ['', Validators.required],
    publicationYear: [new Date().getFullYear(), [Validators.required, Validators.min(1000)]],
    isbn: ['', Validators.required]
  });

  copyForm = this.fb.group({
    bookId: ['', Validators.required],
    numberCopy: ['', Validators.required]
  });

  editingBook: Book | null = null;
  selectedBook: Book | null = null;

  openBookModal(content: TemplateRef<any>) {
    this.editingBook = null;
    this.bookForm.reset({ publicationYear: new Date().getFullYear() });
    this.modalService.open(content, { centered: true });
  }

  editBook(book: Book, content: TemplateRef<any>) {
    this.editingBook = book;
    this.bookForm.patchValue(book);
    this.modalService.open(content, { centered: true });
  }

  saveBook(modal: any) {
    if (this.bookForm.valid) {
      const bookData = this.bookForm.value as Book;
      if (this.editingBook) {
        this.bookService.updateBook({ ...this.editingBook, ...bookData });
      } else {
        this.bookService.addBook(bookData);
      }
      modal.close();
    }
  }

  deleteBook(id: string) {
    if (confirm('¿Estás seguro de eliminar este libro? Se eliminarán todas sus copias.')) {
      this.bookService.deleteBook(id);
    }
  }

  openCopyModal(book: Book, content: TemplateRef<any>) {
    this.selectedBook = book;
    this.copyForm.reset({ bookId: book.id });
    this.modalService.open(content, { centered: true });
  }

  saveCopy(modal: any) {
    if (this.copyForm.valid) {
      this.bookService.addCopy(this.copyForm.value as Partial<BookCopy>);
      modal.close();
    }
  }

  openManageCopiesModal(book: Book, content: TemplateRef<any>) {
    this.selectedBook = book;
    this.modalService.open(content, { centered: true });
  }

  deleteCopy(id: string) {
    if (confirm('¿Estás seguro de eliminar esta copia?')) {
      this.bookService.deleteCopy(id);
    }
  }

  async onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      try {
        const data = await this.excelService.importExcel(file);
        const books: Book[] = data.map(item => ({
          bookTitle: item['Título'] || '',
          author: item['Autor'] || '',
          publicationYear: Number(item['Año de Publicación']) || new Date().getFullYear(),
          isbn: item['ISBN (Opcional)'] || item['ISBN'] || '',
        } as Book));

        this.bookService.addBooks(books);
        alert(`${books.length} libros importados con éxito.`);
        event.target.value = ''; // Reset input
      } catch (error) {
        console.error('Error importing excel:', error);
        alert('Error al importar el archivo Excel. Verifique el formato.');
      }
    }
  }
}

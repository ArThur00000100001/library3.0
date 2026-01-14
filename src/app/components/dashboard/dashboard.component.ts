import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { BookService } from '../../services/book.service';
import { LoanService } from '../../services/loan.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  template: `
    <div class="row g-4">
      <div class="col-12 mb-2">
        <h1 class="display-5 fw-bold">¡Hola de nuevo, {{ authService.currentUser()?.fullName }}!</h1>
        <p class="text-muted">Esto es lo que está pasando en la librería hoy.</p>
      </div>

      <!-- Estadísticas Rápidas -->
      <div class="row g-4 mb-2">
        @if (authService.isAdmin()) {
          <div class="col-md-4">
            <div class="card border-0 shadow-sm bg-primary text-white p-3 h-100">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="text-white-50">Total Usuarios</h6>
                  <h2 class="fw-bold mb-0">{{ userService.users().length }}</h2>
                </div>
                <i class="bi bi-people-fill fs-1"></i>
              </div>
            </div>
          </div>
        }

        <div class="col-md-4">
          <div class="card border-0 shadow-sm bg-success text-white p-3 h-100">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-white-50">{{ authService.isAdmin() ? 'Total Libros' : 'Libros Disponibles' }}</h6>
                <h2 class="fw-bold mb-0">{{ bookService.books().length }}</h2>
              </div>
              <i class="bi bi-journals fs-1"></i>
            </div>
          </div>
        </div>

        <div class="col-md-4">
          <div class="card border-0 shadow-sm bg-info text-white p-3 h-100">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <h6 class="text-white-50">{{ authService.isAdmin() ? 'Préstamos Activos' : 'Mis Préstamos' }}</h6>
                <h2 class="fw-bold mb-0">{{ activeLoansCount() }}</h2>
              </div>
              <i class="bi bi-clock-history fs-1"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Atajos y Accesos Rápidos -->
      <div class="col-12 mt-5">
        <h3 class="fw-bold mb-4">Accesos Rápidos</h3>
        <div class="row g-4">
          
          <div class="col-md-4">
            <a routerLink="/books" class="text-decoration-none h-100 d-block">
              <div class="card h-100 border-0 shadow-sm hover-card">
                <div class="card-body text-center p-4">
                  <div class="icon-shape bg-success-subtle text-success mb-3 mx-auto">
                    <i class="bi bi-search fs-2"></i>
                  </div>
                  <h5 class="fw-bold text-dark">Explorar Catálogo</h5>
                  <p class="text-muted small">Busca y descubre nuevos libros disponibles para préstamo.</p>
                </div>
              </div>
            </a>
          </div>

          <div class="col-md-4">
            <a routerLink="/loans" class="text-decoration-none h-100 d-block">
              <div class="card h-100 border-0 shadow-sm hover-card">
                <div class="card-body text-center p-4">
                  <div class="icon-shape bg-info-subtle text-info mb-3 mx-auto">
                    <i class="bi bi-calendar-check fs-2"></i>
                  </div>
                  <h5 class="fw-bold text-dark">{{ authService.isAdmin() ? 'Gestionar Préstamos' : 'Ver Mis Préstamos' }}</h5>
                  <p class="text-muted small">
                    {{ authService.isAdmin() ? 'Registra y controla las entregas de libros.' : 'Revisa tus libros actuales y fechas de entrega.' }}
                  </p>
                </div>
              </div>
            </a>
          </div>

          @if (authService.isAdmin()) {
            <div class="col-md-4">
              <a routerLink="/users" class="text-decoration-none h-100 d-block">
                <div class="card h-100 border-0 shadow-sm hover-card">
                  <div class="card-body text-center p-4">
                    <div class="icon-shape bg-primary-subtle text-primary mb-3 mx-auto">
                      <i class="bi bi-person-gear fs-2"></i>
                    </div>
                    <h5 class="fw-bold text-dark">Gestionar Usuarios</h5>
                    <p class="text-muted small">Administra los accesos y perfiles de los estudiantes.</p>
                  </div>
                </div>
              </a>
            </div>
          } @else {
             <div class="col-md-4">
              <div class="card h-100 border-0 shadow-sm">
                <div class="card-body text-center p-4">
                  <div class="icon-shape bg-warning-subtle text-warning mb-3 mx-auto">
                    <i class="bi bi-info-circle fs-2"></i>
                  </div>
                  <h5 class="fw-bold text-dark">Ayuda al Lector</h5>
                  <p class="text-muted small">Recuerda devolver tus libros a tiempo para evitar sanciones.</p>
                </div>
              </div>
            </div>
          }

        </div>
      </div>
    </div>
  `,
  styles: [`
    .hover-card {
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      cursor: pointer;
    }
    .hover-card:hover {
      transform: translateY(-10px);
      box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
    }
    .icon-shape {
      width: 64px;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 16px;
    }
    .bg-success-subtle { background-color: rgba(25, 135, 84, 0.1) !important; }
    .bg-info-subtle { background-color: rgba(13, 202, 240, 0.1) !important; }
    .bg-primary-subtle { background-color: rgba(13, 110, 253, 0.1) !important; }
    .bg-warning-subtle { background-color: rgba(255, 193, 7, 0.1) !important; }
  `]
})
export class DashboardComponent {
  authService = inject(AuthService);
  userService = inject(UserService);
  bookService = inject(BookService);
  loanService = inject(LoanService);

  activeLoansCount() {
    const allLoans = this.loanService.loans();
    if (this.authService.isAdmin()) {
      return allLoans.filter(l => !l.returnDate).length;
    } else {
      const studentId = this.authService.currentUser()?.id;
      return allLoans.filter(l => l.userId === studentId && !l.returnDate).length;
    }
  }
}

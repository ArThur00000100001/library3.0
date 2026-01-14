import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm fixed-top">
      <div class="container-fluid">
        <div class="d-flex align-items-center gap-3">
          <button class="btn btn-outline-light btn-sm d-flex align-items-center gap-2" type="button" data-bs-toggle="offcanvas" data-bs-target="#sidebarMenu">
            <i class="bi bi-list fs-4"></i>
            <span class="d-none d-md-inline">Menú</span>
          </button>

          <a class="navbar-brand d-flex align-items-center gap-2 m-0" href="#">
            <i class="bi bi-book-half"></i>
            <span class="fw-bold">Librería 3.0</span>
          </a>
        </div>
        
        <div class="d-flex align-items-center gap-3">
          <button class="btn btn-sm text-white border-0 p-0" (click)="themeService.toggleTheme()" title="Cambiar Tema">
            @if (themeService.darkMode()) {
              <i class="bi bi-sun-fill fs-5"></i>
            } @else {
              <i class="bi bi-moon-stars-fill fs-5"></i>
            }
          </button>
        </div>
      </div>
    </nav>

    <!-- Sidebar Offcanvas Izquierda -->
    <div class="offcanvas offcanvas-start" tabindex="-1" id="sidebarMenu" aria-labelledby="sidebarMenuLabel">
      <div class="offcanvas-header bg-primary text-white">
        <h5 class="offcanvas-title fw-bold" id="sidebarMenuLabel">
          <i class="bi bi-person-circle me-2"></i>
          {{ authService.currentUser()?.fullName }}
        </h5>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Close"></button>
      </div>
      <div class="offcanvas-body d-flex flex-column">
        <div class="mb-4 text-center">
          <span class="badge bg-primary-subtle text-primary border border-primary px-3 py-2">
            {{ authService.isAdmin() ? 'ADMINISTRADOR' : 'ESTUDIANTE' }}
          </span>
        </div>

        <ul class="nav nav-pills flex-column mb-auto gap-2">
          <li class="nav-item">
            <a class="nav-link d-flex align-items-center gap-3 py-3" routerLink="/dashboard" routerLinkActive="active" data-bs-dismiss="offcanvas">
              <i class="bi bi-speedometer2 fs-5"></i> Panel de Control
            </a>
          </li>
          @if (authService.isAdmin()) {
            <li class="nav-item">
              <a class="nav-link d-flex align-items-center gap-3 py-3" routerLink="/users" routerLinkActive="active" data-bs-dismiss="offcanvas">
                <i class="bi bi-people fs-5"></i> Gestión de Usuarios
              </a>
            </li>
          }
          <li class="nav-item">
            <a class="nav-link d-flex align-items-center gap-3 py-3" routerLink="/books" routerLinkActive="active" data-bs-dismiss="offcanvas">
              <i class="bi bi-journal-bookmark fs-5"></i> Catálogo de Libros
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link d-flex align-items-center gap-3 py-3" routerLink="/loans" routerLinkActive="active" data-bs-dismiss="offcanvas">
              <i class="bi bi-clock-history fs-5"></i> 
              {{ authService.isAdmin() ? 'Gestión de Préstamos' : 'Mis Préstamos' }}
            </a>
          </li>
        </ul>

        <hr>
        
        <button class="btn btn-danger w-100 d-flex align-items-center justify-content-center gap-2 py-3" (click)="authService.logout()" data-bs-dismiss="offcanvas">
          <i class="bi bi-box-arrow-right fs-5"></i> Cerrar Sesión
        </button>
      </div>
    </div>

    <main class="container py-5 mt-5">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .nav-link {
      color: var(--bs-body-color);
      border-radius: 12px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .nav-link:hover {
      background-color: var(--bs-primary-bg-subtle);
      color: var(--bs-primary);
      transform: translateX(5px);
    }
    .nav-link.active {
      background-color: var(--bs-primary);
      color: white !important;
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
    }
    .offcanvas {
      width: 300px;
      border-right: none;
      box-shadow: 5px 0 25px rgba(0,0,0,0.1);
    }
  `]
})
export class LayoutComponent {
  authService = inject(AuthService);
  themeService = inject(ThemeService);
}

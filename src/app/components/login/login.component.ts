import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <div class="container d-flex align-items-center justify-content-center vh-100">
      <div class="card shadow-lg p-4" style="width: 400px; border-radius: 15px;">
        <div class="text-center mb-4">
          <i class="bi bi-book-half text-primary" style="font-size: 3rem;"></i>
          <h2 class="fw-bold">Sistema de Librería</h2>
          <p class="text-muted">Por favor, inicia sesión para continuar</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="mb-3">
            <label for="email" class="form-label">Correo Electrónico</label>
            <input 
              type="email" 
              id="email" 
              class="form-control" 
              formControlName="email" 
              [class.is-invalid]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched"
              placeholder="admin@sistema2.com"
            >
          </div>

          <div class="mb-4">
            <label for="password" class="form-label">Contraseña</label>
            <input 
              type="password" 
              id="password" 
              class="form-control" 
              formControlName="password"
              [class.is-invalid]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched"
              placeholder="••••••••"
            >
          </div>

          @if (errorMsg) {
            <div class="alert alert-danger text-center py-2 mb-3">
              {{ errorMsg }}
            </div>
          }

          <button type="submit" class="btn btn-primary w-100 py-2 fw-bold" [disabled]="loginForm.invalid">
            Iniciar Sesión
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      height: 100vh;
    }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  errorMsg = '';

  onSubmit() {
    if (this.loginForm.valid) {
      const { email, password } = this.loginForm.value;
      const success = this.authService.login(email!, password!);
      
      if (success) {
        this.router.navigate(['/dashboard']);
      } else {
        this.errorMsg = 'Correo o contraseña incorrectos';
      }
    }
  }
}

import { Component, inject, TemplateRef } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { ExcelImportService } from '../../services/excel-import.service';
import { User, UserRole } from '../../models/types';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-users',
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="fw-bold"><i class="bi bi-people me-2"></i>Gestión de Usuarios</h2>
      @if (authService.isAdmin()) {
        <div class="d-flex gap-2">
          <input type="file" #fileInput (change)="onFileChange($event)" accept=".xlsx, .xls" style="display: none">
          <button class="btn btn-outline-success" (click)="fileInput.click()">
            <i class="bi bi-file-earmark-excel me-1"></i> Importar Excel
          </button>
          <button class="btn btn-primary" (click)="openUserModal(userModal)">
            <i class="bi bi-person-plus me-1"></i> Agregar Usuario
          </button>
        </div>
      }
    </div>

    <div class="card shadow-sm border-0">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="bg-light text-muted">
            <tr>
              <th>Nombre Completo</th>
              <th>DNI</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Fecha Registro</th>
              @if (authService.isAdmin()) {
                <th class="text-end">Acciones</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (user of userService.users(); track user.id) {
              <tr>
                <td>
                  <div class="fw-bold">{{ user.fullName }}</div>
                  <div class="small text-muted">{{ user.firstLastname }} {{ user.secondLastname }}</div>
                </td>
                <td>{{ user.dni }}</td>
                <td>{{ user.gmail }}</td>
                <td>
                  <span class="badge" [class.bg-warning]="user.role === 'admin'" [class.bg-info]="user.role === 'student'">
                    {{ user.role === 'admin' ? 'Administrador' : 'Estudiante' }}
                  </span>
                </td>
                <td>{{ user.joinDate | date:'dd/MM/yyyy' }}</td>
                @if (authService.isAdmin()) {
                  <td class="text-end">
                    <button class="btn btn-outline-secondary btn-sm me-1" (click)="editUser(user, userModal)" title="Editar">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-outline-danger btn-sm" (click)="deleteUser(user.id)" title="Eliminar">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                }
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="text-center py-4 text-muted">No se encontraron usuarios.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal de Formulario de Usuario -->
    <ng-template #userModal let-modal>
      <div class="modal-header bg-primary text-white">
        <h4 class="modal-title">{{ editingUser ? 'Editar Usuario' : 'Nuevo Usuario' }}</h4>
        <button type="button" class="btn-close btn-close-white" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body">
        <form [formGroup]="userForm">
          <div class="mb-3">
            <label class="form-label">Nombre Completo</label>
            <input type="text" class="form-control" formControlName="fullName" placeholder="Ej: Juan Pérez">
          </div>
          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">Primer Apellido</label>
              <input type="text" class="form-control" formControlName="firstLastname">
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Segundo Apellido</label>
              <input type="text" class="form-control" formControlName="secondLastname">
            </div>
          </div>
          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">DNI</label>
              <input type="text" class="form-control" formControlName="dni">
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Correo (Gmail)</label>
              <input type="email" class="form-control" formControlName="gmail">
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label">Contraseña</label>
            <input type="password" class="form-control" formControlName="password">
          </div>
          <div class="mb-3">
            <label class="form-label">Rol</label>
            <select class="form-select" formControlName="role">
              <option value="student">Estudiante</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline-secondary" (click)="modal.dismiss()">Cancelar</button>
        <button type="button" class="btn btn-primary" [disabled]="userForm.invalid" (click)="saveUser(modal)">
          {{ editingUser ? 'Actualizar Cambios' : 'Guardar Usuario' }}
        </button>
      </div>
    </ng-template>
  `
})
export class UserListComponent {
  userService = inject(UserService);
  authService = inject(AuthService);
  private excelService = inject(ExcelImportService);
  private modalService = inject(NgbModal);
  private fb = inject(FormBuilder);

  userForm = this.fb.group({
    fullName: ['', Validators.required],
    firstLastname: ['', Validators.required],
    secondLastname: ['', Validators.required],
    dni: ['', Validators.required],
    gmail: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    role: ['student', Validators.required]
  });

  editingUser: User | null = null;

  openUserModal(content: TemplateRef<any>) {
    this.editingUser = null;
    this.userForm.reset({ role: 'student' });
    this.modalService.open(content, { centered: true });
  }

  editUser(user: User, content: TemplateRef<any>) {
    this.editingUser = user;
    this.userForm.patchValue(user);
    this.modalService.open(content, { centered: true });
  }

  saveUser(modal: any) {
    if (this.userForm.valid) {
      const userData = this.userForm.value as User;
      if (this.editingUser) {
        this.userService.updateUser({ ...this.editingUser, ...userData });
      } else {
        this.userService.addUser(userData);
      }
      modal.close();
    }
  }

  deleteUser(id: string) {
    if (confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
      this.userService.deleteUser(id);
    }
  }

  async onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      try {
        const data = await this.excelService.importExcel(file);
        const users: User[] = data.map(item => ({
          fullName: item['Nombre Completo'] || '',
          firstLastname: item['Apellido Paterno'] || '',
          secondLastname: item['Apellido Materno'] || '',
          gmail: item['Correo Electrónico'] || '',
          dni: item['DNI (Opcional)'] || item['DNI'] || '',
          password: item['Contraseña'] || '123456',
          role: (item['Rol (admin/student)'] || item['Rol'] || 'student').toLowerCase() as UserRole,
        } as User));

        this.userService.addUsers(users);
        alert(`${users.length} usuarios importados con éxito.`);
        event.target.value = ''; // Reset input
      } catch (error) {
        console.error('Error importing excel:', error);
        alert('Error al importar el archivo Excel. Verifique el formato.');
      }
    }
  }
}

import { Injectable, signal, computed } from '@angular/core';
import { User } from '../models/types';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEY = 'library_user';
  private currentUserSignal = signal<User | null>(this.getStoredUser());

  currentUser = computed(() => this.currentUserSignal());
  isAdmin = computed(() => this.currentUserSignal()?.role === 'admin');
  isAuthenticated = computed(() => this.currentUserSignal() !== null);

  constructor(private router: Router) {}

  login(email: string, pass: string): boolean {
    // Default admin
    if (email === 'admin@sistema2.com' && pass === '1234') {
      const admin: User = {
        id: 'admin-id',
        fullName: 'Administrador del Sistema',
        firstLastname: 'Admin',
        secondLastname: 'Principal',
        dni: '00000000',
        gmail: 'admin@sistema2.com',
        joinDate: new Date().toISOString(),
        role: 'admin'
      };
      this.setUser(admin);
      return true;
    }

    // Check students in local storage (mocking for now)
    const users: User[] = JSON.parse(localStorage.getItem('library_users') || '[]');
    const user = users.find(u => u.gmail === email && u.password === pass);
    
    if (user) {
      this.setUser(user);
      return true;
    }

    return false;
  }

  logout() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  private setUser(user: User) {
    const { password, ...userWithoutPassword } = user;
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(userWithoutPassword));
    this.currentUserSignal.set(userWithoutPassword as User);
  }

  private getStoredUser(): User | null {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  }
}

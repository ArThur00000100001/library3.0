import { Injectable, signal } from '@angular/core';
import { User } from '../models/types';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly STORAGE_KEY = 'library_users';
  private usersSignal = signal<User[]>(this.loadUsers());

  users = this.usersSignal.asReadonly();

  addUser(user: User) {
    const currentUsers = this.usersSignal();
    const updatedUsers = [...currentUsers, { ...user, id: crypto.randomUUID(), joinDate: new Date().toISOString() }];
    this.saveUsers(updatedUsers);
  }

  addUsers(users: User[]) {
    const currentUsers = this.usersSignal();
    const newUsers = users.map(user => ({
      ...user,
      id: crypto.randomUUID(),
      joinDate: new Date().toISOString()
    }));
    this.saveUsers([...currentUsers, ...newUsers]);
  }

  updateUser(updatedUser: User) {
    const updatedUsers = this.usersSignal().map(u => u.id === updatedUser.id ? updatedUser : u);
    this.saveUsers(updatedUsers);
  }

  deleteUser(id: string) {
    const updatedUsers = this.usersSignal().filter(u => u.id !== id);
    this.saveUsers(updatedUsers);
  }

  private loadUsers(): User[] {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  private saveUsers(users: User[]) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
    this.usersSignal.set(users);
  }
}

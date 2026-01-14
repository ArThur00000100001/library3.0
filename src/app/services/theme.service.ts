import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'library_theme';
  darkMode = signal<boolean>(this.loadTheme());

  constructor() {
    effect(() => {
      const isDark = this.darkMode();
      localStorage.setItem(this.THEME_KEY, JSON.stringify(isDark));
      if (isDark) {
        document.body.classList.add('dark-mode');
        document.documentElement.setAttribute('data-bs-theme', 'dark');
      } else {
        document.body.classList.remove('dark-mode');
        document.documentElement.setAttribute('data-bs-theme', 'light');
      }
    });
  }

  toggleTheme() {
    this.darkMode.update(v => !v);
  }

  private loadTheme(): boolean {
    const stored = localStorage.getItem(this.THEME_KEY);
    return stored ? JSON.parse(stored) : false;
  }
}

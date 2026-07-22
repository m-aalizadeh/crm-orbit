import { Injectable, computed, signal } from '@angular/core';
import { AppUser } from '../models/crm.models';

const STORAGE_KEY = 'crm.session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user = signal<AppUser | null>(this.restoreSession());

  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);

  login(email: string, _password: string): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const name = email.split('@')[0].replace(/[.\-_]/g, ' ');
        const titled = name.replace(/\b\w/g, (c) => c.toUpperCase());
        const user: AppUser = {
          name: titled || 'Team Member',
          email,
          initials:
            titled
              .split(' ')
              .map((p) => p[0])
              .slice(0, 2)
              .join('')
              .toUpperCase() || 'TM',
        };
        this._user.set(user);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        resolve();
      }, 500);
    });
  }

  logout(): void {
    this._user.set(null);
    localStorage.removeItem('crm.session');
  }

  private restoreSession(): AppUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AppUser) : null;
    } catch {
      return null;
    }
  }
}

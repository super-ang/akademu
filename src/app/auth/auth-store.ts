import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import type { Profile } from '../shared/profile';

export const AUTH_STORAGE_KEY = 'akademu.auth.session';

export interface DemoAccount {
  readonly username: string;
  readonly password: string;
  readonly profile: Profile;
}

/** Dummy accounts, kept client-side until a real backend exists. */
export const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    username: 'academu',
    password: 'P@ssw0rd312',
    profile: {
      id: 'academu',
      name: 'Academu',
      email: 'academu@akademu.id',
      role: 'Administrator',
      initials: 'AC',
      photoUrl: '',
    },
  },
];

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly session = signal<Profile | null>(this.restore());
  readonly user = this.session.asReadonly();
  readonly authenticated = computed(() => this.session() !== null);

  login(username: string, password: string): boolean {
    const account = DEMO_ACCOUNTS.find(
      (candidate) => candidate.username === username.trim() && candidate.password === password,
    );
    if (!account) {
      return false;
    }
    this.session.set(account.profile);
    this.write(account.username);
    return true;
  }

  logout(): void {
    this.session.set(null);
    this.write(null);
  }

  private restore(): Profile | null {
    if (!this.browser) {
      return null;
    }
    try {
      const username = this.document.defaultView?.localStorage.getItem(AUTH_STORAGE_KEY);
      return DEMO_ACCOUNTS.find((account) => account.username === username)?.profile ?? null;
    } catch (error) {
      console.error('Akademu: unable to read the saved session.', error);
      return null;
    }
  }

  private write(username: string | null): void {
    if (!this.browser) {
      return;
    }
    try {
      const storage = this.document.defaultView?.localStorage;
      if (username === null) {
        storage?.removeItem(AUTH_STORAGE_KEY);
      } else {
        storage?.setItem(AUTH_STORAGE_KEY, username);
      }
    } catch (error) {
      console.error('Akademu: unable to save the session.', error);
    }
  }
}

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthStore, DEMO_ACCOUNTS } from '../../auth/auth-store';
import { LayoutPreferences } from '../../layout/layout-preferences';

@Component({
  selector: 'app-login',
  imports: [RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  readonly preferences = inject(LayoutPreferences);
  readonly demo = DEMO_ACCOUNTS[0];
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly username = signal('');
  readonly password = signal('');
  readonly error = signal('');

  constructor() {
    if (this.auth.authenticated()) {
      void this.router.navigateByUrl('/');
    }
  }

  submit(event: Event): void {
    event.preventDefault();
    if (this.auth.login(this.username(), this.password())) {
      this.error.set('');
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      void this.router.navigateByUrl(returnUrl?.startsWith('/') ? returnUrl : '/');
      return;
    }
    this.error.set(this.preferences.text(
      'Username atau password salah. Coba lagi.',
      'Incorrect username or password. Try again.',
    ));
  }
}

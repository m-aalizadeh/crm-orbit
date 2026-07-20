import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Avatar } from '../../shared/components/avatar/avatar';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

const NAV: NavItem[] = [
  { path: '/dashboard', label: 'Dashboard', icon: '◧' },
  { path: '/contacts', label: 'Contacts', icon: '◔' },
  { path: '/companies', label: 'Companies', icon: '▣' },
  { path: '/deals', label: 'Pipeline', icon: '⇄' },
  { path: '/activities', label: 'Activities', icon: '☰' },
];

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterLink, RouterOutlet, RouterLinkActive, Avatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly nav = NAV;
  readonly user = this.auth.user;

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('./login');
  }
}

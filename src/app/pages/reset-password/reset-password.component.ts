import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DataService } from '../../services/data.service';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [FormsModule, RouterLink, TooltipDirective],
  templateUrl: './reset-password.component.html',
  styleUrls: ['../login/login.component.scss'],
})
export class ResetPasswordComponent {
  private dataService = inject(DataService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  token = this.route.snapshot.queryParamMap.get('token') ?? '';
  newPassword = '';
  confirmPassword = '';

  showNewPassword = signal(false);
  showConfirmPassword = signal(false);
  done = signal(false);
  loading = signal(false);
  error = signal('');

  get hasMinLength(): boolean {
    return this.newPassword.length >= 8;
  }

  get hasLetterAndNumber(): boolean {
    return /[A-Za-z]/.test(this.newPassword) && /[0-9]/.test(this.newPassword);
  }

  get passwordsMatch(): boolean {
    return this.newPassword.length > 0 && this.newPassword === this.confirmPassword;
  }

  get isValid(): boolean {
    return (
      this.token.length > 0 &&
      this.hasMinLength &&
      this.hasLetterAndNumber &&
      this.passwordsMatch
    );
  }

  toggleNewPassword(): void {
    this.showNewPassword.update((visible) => !visible);
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword.update((visible) => !visible);
  }

  async onSubmit(): Promise<void> {
    this.error.set('');
    if (!this.isValid) return;

    this.loading.set(true);
    try {
      const ok = await this.dataService.resetPassword(this.token, this.newPassword);
      if (ok) {
        this.done.set(true);
        setTimeout(() => this.router.navigate(['/login']), 2500);
      } else {
        this.error.set('El enlace no es válido o ha caducado. Solicita uno nuevo.');
      }
    } finally {
      this.loading.set(false);
    }
  }
}

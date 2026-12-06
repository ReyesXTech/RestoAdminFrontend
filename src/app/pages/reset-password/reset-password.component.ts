import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [FormsModule, RouterLink],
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

  done = signal(false);
  loading = signal(false);
  error = signal('');

  get isValid(): boolean {
    return (
      this.token.length > 0 &&
      this.newPassword.length >= 10 &&
      /[A-Za-z]/.test(this.newPassword) &&
      /[0-9]/.test(this.newPassword) &&
      this.newPassword === this.confirmPassword
    );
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

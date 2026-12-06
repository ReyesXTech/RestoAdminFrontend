import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['../login/login.component.scss'],
})
export class ForgotPasswordComponent {
  private dataService = inject(DataService);

  email = '';
  sent = signal(false);
  loading = signal(false);
  error = signal(false);

  async onSubmit(): Promise<void> {
    if (!this.email.trim()) return;

    this.error.set(false);
    this.loading.set(true);

    try {
      await this.dataService.forgotPassword(this.email.trim());
      // Mostramos siempre el mismo mensaje: no revelamos si el email existe.
      this.sent.set(true);
    } finally {
      this.loading.set(false);
    }
  }
}

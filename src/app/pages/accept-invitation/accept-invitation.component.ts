import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-accept-invitation',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './accept-invitation.component.html',
  styleUrls: ['../login/login.component.scss'],
})
export class AcceptInvitationComponent {
  private dataService = inject(DataService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  token = this.route.snapshot.queryParamMap.get('token') ?? '';
  password = '';
  confirmPassword = '';

  done = signal(false);
  loading = signal(false);
  error = signal('');

  get isValid(): boolean {
    return (
      this.token.length > 0 &&
      this.password.length >= 10 &&
      /[A-Za-z]/.test(this.password) &&
      /[0-9]/.test(this.password) &&
      this.password === this.confirmPassword
    );
  }

  async onSubmit(): Promise<void> {
    this.error.set('');
    if (!this.isValid) return;

    this.loading.set(true);
    try {
      const ok = await this.dataService.acceptInvitation(this.token, this.password);
      if (ok) {
        this.done.set(true);
        setTimeout(() => this.router.navigate(['/login']), 2500);
      } else {
        this.error.set('La invitación no es válida o ha caducado. Pide una nueva.');
      }
    } finally {
      this.loading.set(false);
    }
  }
}

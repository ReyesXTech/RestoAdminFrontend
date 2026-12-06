import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  private dataService = inject(DataService);
  private router = inject(Router);

  identifier = '';
  password = '';
  error = signal(false);
  loading = signal(false);

  async onSubmit(): Promise<void> {
    this.error.set(false);
    this.loading.set(true);

    try {
      const success = await this.dataService.login(this.identifier, this.password);
      if (success) {
        this.router.navigate(['/pedidos']);
      } else {
        this.error.set(true);
      }
    } catch {
      this.error.set(true);
    } finally {
      this.loading.set(false);
    }
  }
}

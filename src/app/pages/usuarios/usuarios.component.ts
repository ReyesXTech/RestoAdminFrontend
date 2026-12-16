import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DataService } from '../../services/data.service';
import { ToastService } from '../../services/toast.service';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';
import {
  CountryCode,
  DEFAULT_PHONE_COUNTRY,
  isValidPhone,
  parseStoredPhone,
  toE164,
} from '../../shared/phone/phone.utils';
import { PhoneCountrySelectComponent } from '../../shared/components/phone-country-select/phone-country-select.component';
import { UserResponse, UserRole } from '../../models';
import { TooltipService } from '../../services/tooltip.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [FormsModule, CommonModule, TooltipDirective, PhoneCountrySelectComponent],
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.scss'],
})
export class UsuariosComponent implements OnInit {
  readonly UserRole = UserRole;

  private tooltipService = inject(TooltipService);
  private dataService = inject(DataService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  readonly users = this.dataService.users;
  readonly currentUser = this.dataService.currentUser;

  readonly roles: UserRole[] = [UserRole.Admin, UserRole.Operador];

  showDeleteModal = signal(false);
  userToDelete = signal<UserResponse | null>(null);

  showModal = false;
  modalMode: 'add' | 'edit' | 'invite' = 'add';
  editingId: string | null = null;

  formName = '';
  formEmail = '';
  formPhoneCountryIso: CountryCode = DEFAULT_PHONE_COUNTRY;
  formPhoneNationalNumber = '';
  formRole: UserRole = UserRole.Operador;
  formPassword = '';

  ngOnInit(): void {
    const user = this.currentUser();
    if (!this.isAdminUser(user)) {
      this.toastService.show('Acceso restringido a administradores', 'error');
      this.router.navigate(['/pedidos']);
      return;
    }
    this.dataService.loadUsers();
  }

  private isAdminUser(user: any): boolean {
    if (!user) return false;
    if (typeof user.role === 'number') {
      return user.role === UserRole.Admin;
    }
    if (typeof user.role === 'string') {
      return user.role.toLowerCase() === 'admin';
    }
    return false;
  }

  openAddModal(): void {
    this.formName = '';
    this.formEmail = '';
    this.formPhoneCountryIso = DEFAULT_PHONE_COUNTRY;
    this.formPhoneNationalNumber = '';
    this.formPassword = '';
    this.formRole = UserRole.Operador;
    this.showModal = true;
    this.editingId = null;
    this.modalMode = 'add';
  }

  openEditModal(user: UserResponse): void {
    this.formName = user.fullName;
    this.formEmail = user.email ?? '';
    // Dividir el teléfono en país y número
    const phoneInfo = parseStoredPhone(user.phone || '');
    this.formPhoneCountryIso = phoneInfo.countryIso;
    this.formPhoneNationalNumber = phoneInfo.nationalNumber;
    this.formRole = this.normalizeRole(user.role);
    this.formPassword = '';
    this.showModal = true;
    this.editingId = user.id;
    this.modalMode = 'edit';
  }

  openInviteModal(): void {
    this.formName = '';
    this.formEmail = '';
    this.formPhoneCountryIso = DEFAULT_PHONE_COUNTRY;
    this.formPhoneNationalNumber = '';
    this.formPassword = '';
    this.formRole = UserRole.Operador;
    this.showModal = true;
    this.editingId = null;
    this.modalMode = 'invite';
  }

  /** Deja solo dígitos en el número local (máx. 15, límite de E.164). */
  onPhoneInput(): void {
    const digits = this.formPhoneNationalNumber.replace(/\D/g, '').slice(0, 15);
    if (digits !== this.formPhoneNationalNumber) {
      this.formPhoneNationalNumber = digits;
    }
  }

  closeModal(): void {
    this.showModal = false;
  }

  getRoleName(role: any): string {
    if (typeof role === 'number') {
      return role === UserRole.Admin ? 'Admin' : 'Operario';
    }
    if (typeof role === 'string') {
      return role.toLowerCase() === 'admin' ? 'Admin' : 'Operario';
    }
    return 'Operario';
  }

  getRoleBadgeClass(role: any): string {
    if (typeof role === 'number') {
      return role === UserRole.Admin ? 'admin' : 'operario';
    }
    if (typeof role === 'string') {
      const normalized = role.trim().toLowerCase();
      if (normalized === 'admin') return 'admin';
      if (normalized === 'operador' || normalized === 'operario') return 'operario';
    }
    return 'operario';
  }

  private normalizeRole(role: any): UserRole {
    if (typeof role === 'number') {
      return role;
    }
    if (typeof role === 'string') {
      const normalized = role.trim().toLowerCase();
      if (normalized === 'admin') return UserRole.Admin;
      if (normalized === 'operador' || normalized === 'operario') return UserRole.Operador;
    }
    return UserRole.Operador;
  }

  async saveUser(): Promise<void> {
    if (!this.formName.trim() || !this.formPhoneNationalNumber.trim()) return;

    // El email es obligatorio al crear y al invitar: es el identificador de login.
    if (this.modalMode !== 'edit' && !this.formEmail.trim()) {
      this.toastService.show('El email es obligatorio', 'error');
      return;
    }

    if (!isValidPhone(this.formPhoneCountryIso, this.formPhoneNationalNumber)) {
      this.toastService.show('Número de teléfono inválido para el país seleccionado', 'error');
      return;
    }

    const fullPhone = toE164(this.formPhoneCountryIso, this.formPhoneNationalNumber);

    try {
      if (this.modalMode === 'invite') {
        await this.dataService.inviteUser({
          fullName: this.formName,
          email: this.formEmail.trim(),
          phone: fullPhone,
          role: this.formRole,
        });
        this.toastService.show('Invitación enviada por correo', 'success');
        this.closeModal();
        return;
      }

      if (this.modalMode === 'add') {
        await this.dataService.addUser({
          fullName: this.formName,
          email: this.formEmail.trim(),
          phone: fullPhone,
          role: this.formRole,
          password: this.formPassword,
        });
      } else if (this.editingId) {
        await this.dataService.updateUser({
          id: this.editingId,
          fullName: this.formName,
          email: this.formEmail.trim() || undefined,
          phone: fullPhone,
          role: this.formRole,
          password: this.formPassword || undefined,
        });
      }
      this.closeModal();
      this.dataService.loadUsers();
      this.toastService.show('Usuario guardado', 'success');
    } catch (error) {
      console.error('Error saving user', error);
      this.toastService.show('No se pudo guardar el usuario', 'error');
    }
  }

  deleteUser(user: UserResponse): void {
    if (!this.isAdminUser(this.currentUser())) return;
    this.userToDelete.set(user);
    this.showDeleteModal.set(true);
  }

  async confirmDelete(): Promise<void> {
    const user = this.userToDelete();
    if (user) {
      try {
        await this.dataService.deleteUser(user.id);
        this.showDeleteModal.set(false);
        this.userToDelete.set(null);
        this.dataService.loadUsers();
        this.toastService.show('Usuario eliminado', 'success');
      } catch (error) {
        console.error('Error deleting user', error);
        this.toastService.show('No se pudo eliminar el usuario', 'error');
      }
    }
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.userToDelete.set(null);
  }

  showActionTooltip(event: MouseEvent, action: 'edit' | 'delete'): void {
    const button = event.currentTarget as HTMLElement;
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top - 8;
    const text = action === 'edit' ? 'Editar' : 'Eliminar';
    this.tooltipService.show(text, x, y);
  }

  hideActionTooltip(): void {
    this.tooltipService.hide();
  }
}

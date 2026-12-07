import { UserRole } from './common.models';

// ------------------- Crear usuario -------------------
export interface CreateUserCommand {
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  password: string;
}

// ------------------- Invitar usuario -------------------
export interface InviteUserCommand {
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
}

// ------------------- Listar todos los usuarios -------------------
export interface GetAllUsersQuery {} // vacío

// Respuesta para GetById y GetAll
export interface UserResponse {
  id: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  role: UserRole; // antes string → ahora enum
  photoUrl?: string | null;
  /** Solo el dueño de la plataforma ve solicitudes de alta. */
  isPlatformOwner?: boolean;
  createdAtUtc: string;
  lastLoginUtc?: string | null;
  isActive: boolean;
}

// ------------------- NUEVAS queries -------------------
export interface GetUserByIdQuery {
  id: string;
}

// ------------------- NUEVOS comandos -------------------
export interface UpdateUserCommand {
  id: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  role?: UserRole | null;
  password?: string | null;
  isActive?: boolean | null;
}

export interface DeleteUserCommand {
  id: string;
}

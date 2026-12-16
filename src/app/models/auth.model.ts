export interface LoginCommand {
  /** Email con el que se inicia sesión (único en todo el sistema). */
  identifier: string;
  password: string;
}

/**
 * Respuesta del login. El token ya NO viene en el cuerpo: viaja en cookies
 * httpOnly que el navegador gestiona solo.
 */
export interface LoginResponse {
  userId: string;
  fullName: string;
  role: string;
  email?: string | null;
  isPlatformOwner?: boolean;
}

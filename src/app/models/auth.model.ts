export interface LoginCommand {
  /** Email o nombre de usuario. El backend acepta ambos. */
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

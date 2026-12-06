export interface LoginCommand {
  /** Email o nombre de usuario. El backend acepta ambos. */
  identifier: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  fullName: string;
  role: string;
  userId: string;
}

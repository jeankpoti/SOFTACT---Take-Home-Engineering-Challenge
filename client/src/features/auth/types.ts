export interface AuthUser {
  id: string;
  username: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface AuthUser {
  id: string;
  email: string | null;
  name: string | null;
  avatarUrl: string | null;
  username: string | null;
}

export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "unavailable" | "error";

export interface AuthContextType {
  user: AuthUser | null;
  status: AuthStatus;
  error: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  signInWithGitHub: (next?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

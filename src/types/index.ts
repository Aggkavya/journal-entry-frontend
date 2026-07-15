// Mirrors backend ApiResponse<T>
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

// Mirrors backend UserResponse
export interface UserProfile {
  id: number;
  userName: string;
  roles: string[];
}

// Mirrors backend LoginResponse (NOT wrapped in ApiResponse)
export interface LoginResponse {
  token: string;
  userName: string;
  message: string;
}

// Mirrors backend JournalEntryResponse
export interface JournalEntry {
  id: number;
  title: string;
  content: string;
  date: string; // ISO LocalDateTime string from backend, e.g. "2026-07-16T10:32:11.123"
}

export interface JournalEntryRequest {
  title: string;
  content: string;
}

export interface AuthCredentials {
  userName: string;
  password: string;
}

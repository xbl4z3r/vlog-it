interface RegisterResponse {
  success: boolean;
  error?: string;
}

interface RegisterRequest {
  email: string;
  passwordHash: string;
  username: string;
  fullName: string;
  phoneNumber: string;
}

interface LoginResponse {
  success: boolean;
  error?: string;
}

interface LoginRequest {
  email: string;
  passwordHash: string;
}

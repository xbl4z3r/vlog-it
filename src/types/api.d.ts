interface GenericAPIResponse {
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

interface LoginRequest {
  email: string;
  passwordHash: string;
}

interface ForgotPasswordRequest {
  email: string;
}

interface ResetPasswordRequest {
  token: string;
  newPasswordHash: string;
}

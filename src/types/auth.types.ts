import type { Gender } from "./user.types";

export interface RegisterFormData extends Omit<RegisterRequest, "gender"> {
  gender: Gender | "";
  confirmPassword: string;
}

export interface RegisterRequest {
  fullName: string;
  birthDate: string;
  email: string;
  gender: Gender | null;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

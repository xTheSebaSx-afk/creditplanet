
import type { Gender, User } from "./user.types";

export interface RegisterFormData extends Omit<User, "gender"|"userId"> {
  gender: Gender | "";
  password: string;
  confirmPassword: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}

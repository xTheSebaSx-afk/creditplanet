
export type Gender = "male" | "female" | "other";

export interface User {
  fullName: string;
  birthDate: string;
  email: string;
  gender?: Gender;
  userId: number
}

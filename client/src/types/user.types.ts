
export type Gender = "MALE" | "FEMALE" | "OTHER";

export interface User {
  fullName: string;
  birthDate: string;
  email: string;
  gender: Gender | null;
  userId: string;
  createdAt: string;
}

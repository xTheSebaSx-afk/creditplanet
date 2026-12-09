
import type { User } from "@/types/user.types";

export const mockUsers: User[] = [
  {
    userId: 1,
    fullName: "Sebastián Pérez",
    birthDate: "2003-05-15",
    email: "sebastian@example.com",
    gender: "male",
  },
  {
    userId: 2,
    fullName: "Andrea García",
    birthDate: "2002-08-20",
    email: "andrea@example.com",
    gender: "female",
  },
  {
    userId: 3,
    fullName: "Daniel Torres",
    birthDate: "2004-03-12",
    email: "daniel@example.com",
    gender: "male",
  },
];

export const mockCurrentUser = mockUsers[0]!;

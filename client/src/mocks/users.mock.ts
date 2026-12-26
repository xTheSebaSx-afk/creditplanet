import type { User } from "@/types/user.types";

export const mockUsers: User[] = [
  {
    userId: "mock-user-1",
    fullName: "Usuario de prueba 1",
    birthDate: "2003-05-15",
    email: "usuario1@example.com",
    gender: "MALE",
    createdAt: "2026-12-01T13:00:00Z",
  },
  {
    userId: "mock-user-2",
    fullName: "Andrea García",
    birthDate: "2002-08-20",
    email: "andrea@example.com",
    gender: "FEMALE",
    createdAt: "2026-12-02T14:30:00Z",
  },
  {
    userId: "mock-user-3",
    fullName: "Daniel Torres",
    birthDate: "2004-03-12",
    email: "daniel@example.com",
    gender: null,
    createdAt: "2026-12-03T15:00:00Z",
  },
];

export const mockCurrentUser = mockUsers[0]!;
import type { User } from "@/types/user.types";
import { createContext } from "react";

type AuthContextValue = {
  user: User
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export default AuthContext;
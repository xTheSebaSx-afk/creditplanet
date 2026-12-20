import type { ReactNode } from 'react'
import AuthContext from './AuthContext'
import { mockCurrentUser } from '@/mocks/users.mock'

function AuthProvider({
  children
}: { children: ReactNode }) {
  return (
    <AuthContext.Provider value={{
      user: mockCurrentUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
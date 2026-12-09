import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, isAdmin: false, loading: true })

  useEffect(() => onAuthStateChanged(auth, async (user) => {
    if (!user) return setState({ user: null, isAdmin: false, loading: false })
    let isAdmin = false
    try { isAdmin = (await getDoc(doc(db, 'admins', user.uid))).exists() } catch { /* sem permissão */ }
    setState({ user, isAdmin, loading: false })
  }), [])

  const value = {
    ...state,
    login: (email, password) => signInWithEmailAndPassword(auth, email, password),
    logout: () => signOut(auth),
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

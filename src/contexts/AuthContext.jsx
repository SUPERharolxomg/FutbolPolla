import { createContext, useContext, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth'
import { doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore'
import { auth, db } from '../firebase'

const googleProvider = new GoogleAuthProvider()

const AuthContext = createContext()

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  async function register(email, password, displayName) {
    const result = await createUserWithEmailAndPassword(auth, email, password)
    const isAdmin = email === import.meta.env.VITE_ADMIN_EMAIL

    await setDoc(doc(db, 'users', result.user.uid), {
      uid: result.user.uid,
      email,
      displayName,
      role: isAdmin ? 'admin' : 'user',
      paymentStatus: isAdmin ? 'approved' : 'pending',
      createdAt: new Date().toISOString(),
      approvedAt: isAdmin ? new Date().toISOString() : null,
      totalPoints: 0,
    })

    return result
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  async function loginWithGoogle() {
    const result = await signInWithPopup(auth, googleProvider)
    const user = result.user
    const isAdmin = user.email === import.meta.env.VITE_ADMIN_EMAIL
    const userRef = doc(db, 'users', user.uid)
    const snap = await getDoc(userRef)
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email.split('@')[0],
        role: isAdmin ? 'admin' : 'user',
        paymentStatus: isAdmin ? 'approved' : 'pending',
        createdAt: new Date().toISOString(),
        approvedAt: isAdmin ? new Date().toISOString() : null,
        totalPoints: 0,
      })
    }
    return result
  }

  function logout() {
    return signOut(auth)
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user)
      if (!user) {
        setUserProfile(null)
        setLoading(false)
      }
    })
    return unsub
  }, [])

  useEffect(() => {
    if (!currentUser) return
    const unsub = onSnapshot(doc(db, 'users', currentUser.uid), (snap) => {
      if (snap.exists()) setUserProfile(snap.data())
      setLoading(false)
    })
    return unsub
  }, [currentUser])

  const value = { currentUser, userProfile, loading, register, login, loginWithGoogle, logout }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

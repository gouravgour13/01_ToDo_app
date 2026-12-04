'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(true);
  const [configError, setConfigError] = useState('');

  useEffect(() => {
    let unsubscribe = () => {};

    async function initAuth() {
      try {
        const res = await fetch('/api/config');
        const data = await res.json();

        if (!data.isConfigured) {
          setIsConfigured(false);
          setLoading(false);
          return;
        }

        const app = getApps().length > 0 ? getApps()[0] : initializeApp(data.firebase);
        const authInstance = getAuth(app);
        setAuth(authInstance);

        unsubscribe = onAuthStateChanged(authInstance, (firebaseUser) => {
          setUser(firebaseUser);
          setLoading(false);
        });
      } catch (err) {
        setConfigError(err.message || 'Failed to initialize Firebase.');
        setLoading(false);
      }
    }

    initAuth();
    return () => unsubscribe();
  }, []);

  async function signInWithGoogle() {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  }

  async function signInWithEmail(email, password) {
    if (!auth) return;
    await signInWithEmailAndPassword(auth, email, password);
  }

  async function signUpWithEmail(email, password) {
    if (!auth) return;
    await createUserWithEmailAndPassword(auth, email, password);
  }

  async function signOutUser() {
    if (!auth) return;
    await signOut(auth);
  }

  async function getIdToken() {
    if (!user) {
      throw new Error('You must be signed in.');
    }
    return user.getIdToken();
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isConfigured,
        configError,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOutUser,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}

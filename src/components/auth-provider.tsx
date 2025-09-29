// src/components/auth-provider.tsx
'use client';
import React, { createContext, useContext } from 'react';
import {
  useAuthState,
  useSignInWithGoogle,
} from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase/config';
import { signOut as firebaseSignOut, User, GoogleAuthProvider } from 'firebase/auth';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
  user: User | null | undefined;
  loading: boolean;
  error: Error | undefined;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, loading, error] = useAuthState(auth);
  const [signInWithGoogle] = useSignInWithGoogle(auth);

  const signIn = async () => {
    await signInWithGoogle();
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// src/components/firebase-provider.tsx
'use client';
import { app } from '@/lib/firebase/config';
import React from 'react';

// This is a simple context to make sure we initialize Firebase only once.
const FirebaseContext = React.createContext(app);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseContext.Provider value={app}>{children}</FirebaseContext.Provider>
  );
}

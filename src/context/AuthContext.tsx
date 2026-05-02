import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../firebase';

const ALLOWED: Record<string, string> = {
  'william@eoamedia.net':  'Will',
  'eoamediallc@gmail.com': 'Kamil',
};

interface AuthContextType {
  user: User | null;
  userName: string | null;
  loading: boolean;
  authError: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,      setUser]      = useState<User | null>(null);
  const [userName,  setUserName]  = useState<string | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        const email = u.email?.toLowerCase() ?? '';
        const name  = ALLOWED[email];
        if (name) {
          setUser(u);
          setUserName(name);
          setAuthError(null);
        } else {
          await signOut(auth);
          setUser(null);
          setUserName(null);
          setAuthError('This account is not authorized for EOA Work Engine.');
        }
      } else {
        setUser(null);
        setUserName(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = async (email: string, password: string) => {
    setAuthError(null);
    await signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, userName, loading, authError, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

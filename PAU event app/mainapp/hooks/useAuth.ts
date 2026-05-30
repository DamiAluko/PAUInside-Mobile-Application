
import { useAuth as useFirebaseAuth } from '@/contexts/AuthContext';

export function useAuth() {
  const { user, loading, signIn, signUp, signOut } = useFirebaseAuth();
  
  return {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    login: signIn,
    signup: signUp,
    logout: signOut,
  };
}

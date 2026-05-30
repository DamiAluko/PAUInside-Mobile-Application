import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
  fetchSignInMethodsForEmail,
  updateProfile,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth, db } from "@/firebase.config";
import { doc, deleteDoc, getDoc, setDoc } from "firebase/firestore";
import { friendlyErrorMessage } from "@/utils/friendlyErrors";
import { User } from "@/types";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    userData: Partial<User>,
  ) => Promise<void>;
  signOut: () => Promise<void>;
  clearCurrentUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "pau_user_data";

// Get user data from AsyncStorage
const getStoredUser = async (userId: string): Promise<User | null> => {
  try {
    console.log("AuthProvider: Getting stored user for", userId);
    const data = await AsyncStorage.getItem(`${STORAGE_KEY}_${userId}`);
    if (data) {
      const user = JSON.parse(data);
      console.log("AuthProvider: Found stored user", user.name, user.email);
      return user;
    } else {
      console.log("AuthProvider: No stored user found for", userId);
    }
  } catch (error) {
    console.error("AuthProvider: Error reading from AsyncStorage", error);
  }
  return null;
};

// Save user data to AsyncStorage
const saveUserToStorage = async (user: User): Promise<void> => {
  try {
    console.log(
      "AuthProvider: Saving user to AsyncStorage",
      user.name,
      user.email,
    );
    await AsyncStorage.setItem(
      `${STORAGE_KEY}_${user.id}`,
      JSON.stringify(user),
    );
  } catch (error) {
    console.error("AuthProvider: Error writing to AsyncStorage", error);
  }
};

// Remove user data from AsyncStorage
const removeUserFromStorage = async (userId: string): Promise<void> => {
  try {
    await AsyncStorage.removeItem(`${STORAGE_KEY}_${userId}`);
  } catch (error) {
    console.error("AuthProvider: Error removing from AsyncStorage", error);
  }
};

const getUserFromFirestore = async (userId: string): Promise<User | null> => {
  try {
    console.log("AuthProvider: Loading user from Firestore", userId);
    const userDoc = await getDoc(doc(db, "users", userId));
    if (userDoc.exists()) {
      const data = userDoc.data() as User;
      return {
        ...data,
        id: userId,
      };
    }
  } catch (error) {
    console.error("AuthProvider: Error reading user from Firestore", error);
  }
  return null;
};

const saveUserToFirestore = async (user: User): Promise<void> => {
  try {
    console.log("AuthProvider: Saving user to Firestore", user.id, user.email);
    await setDoc(doc(db, "users", user.id), user, { merge: true });
  } catch (error) {
    console.error("AuthProvider: Error saving user to Firestore", error);
  }
};

const deleteUserFromFirestore = async (userId: string): Promise<void> => {
  try {
    console.log("AuthProvider: Deleting user from Firestore", userId);
    await deleteDoc(doc(db, "users", userId));
  } catch (error) {
    console.error("AuthProvider: Error deleting user from Firestore", error);
  }
};

// Check if email exists in Firebase
const checkEmailExists = async (email: string): Promise<boolean> => {
  try {
    console.log("AuthProvider: Checking if email exists:", email);
    const methods = await fetchSignInMethodsForEmail(auth, email);
    const exists = methods.length > 0;
    console.log("AuthProvider: Email exists?", exists, "Methods:", methods);
    return exists;
  } catch (error: any) {
    console.error("AuthProvider: Error checking email", error.message);
    // If we get an error, assume it doesn't exist
    return false;
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const isMounted = useRef(true);

  // Listen to Firebase auth state changes
  useEffect(() => {
    isMounted.current = true;
    console.log("AuthProvider: Setting up auth listener");

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          console.log(
            "AuthProvider: Firebase user detected:",
            firebaseUser.email,
          );
          // Get user data from AsyncStorage
          const storedUser = await getStoredUser(firebaseUser.uid);

          if (storedUser) {
            // User found in storage
            if (isMounted.current) {
              console.log(
                "AuthProvider: Setting stored user:",
                storedUser.name,
              );
              setUser(storedUser);
              setLoading(false);
            }
          } else {
            // If no local storage, try Firestore profile first
            const firestoreUser = await getUserFromFirestore(firebaseUser.uid);
            if (firestoreUser) {
              console.log(
                "AuthProvider: Found user in Firestore:",
                firestoreUser.name,
              );
              if (isMounted.current) {
                setUser(firestoreUser);
                await saveUserToStorage(firestoreUser);
                setLoading(false);
              }
            } else {
              const userName = firebaseUser.displayName || "Student";
              console.log(
                "AuthProvider: No stored user, creating from Firebase with name:",
                userName,
              );

              const minimalUser: User = {
                id: firebaseUser.uid,
                email: firebaseUser.email || "",
                name: userName,
                schoolId: "",
                department: "",
                level: "",
                bio: "",
                interests: [],
              };

              if (isMounted.current) {
                setUser(minimalUser);
                await saveUserToStorage(minimalUser);
                setLoading(false);
              }
            }
          }
        } else {
          // No Firebase user logged in
          if (isMounted.current) {
            console.log("AuthProvider: No Firebase user");
            setUser(null);
            setLoading(false);
          }
        }
      } catch (error) {
        console.error("AuthProvider: Error during auth state change", error);
        if (isMounted.current) {
          setLoading(false);
        }
      }
    });

    return () => {
      isMounted.current = false;
      unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    console.log("AuthProvider: Signing in user", email);
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      console.log("AuthProvider: Sign in successful");
    } catch (error: any) {
      console.error("AuthProvider: Sign in error", error?.message || error);
      throw new Error(friendlyErrorMessage(error));
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  const signUp = async (
    email: string,
    password: string,
    userData: Partial<User>,
  ) => {
    console.log("AuthProvider: Signing up user", email);
    setLoading(true);
    try {
      // Check if email already exists
      const emailExists = await checkEmailExists(email);
      if (emailExists) {
        throw new Error(
          "This email is already registered. Please sign in or use a different email.",
        );
      }

      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const newUser: User = {
        id: result.user.uid,
        email,
        name: userData.name || "Student",
        schoolId: userData.schoolId || "",
        department: userData.department || "",
        level: userData.level || "",
        bio: userData.bio || "",
        interests: userData.interests || [],
      };

      // Update Firebase displayName so it persists
      await updateProfile(result.user, {
        displayName: newUser.name,
      });

      // Save user profile to Firestore
      await saveUserToFirestore(newUser);

      // Save user data to AsyncStorage
      await saveUserToStorage(newUser);

      if (isMounted.current) {
        setUser(newUser);
        console.log(
          "AuthProvider: Sign up successful, saved name:",
          newUser.name,
        );
      }
    } catch (error: any) {
      console.error("AuthProvider: Sign up error", error?.message || error);
      throw new Error(friendlyErrorMessage(error));
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  const signOut = async () => {
    console.log("AuthProvider: Signing out user");
    setLoading(true);
    try {
      if (user?.id) {
        await removeUserFromStorage(user.id);
      }
      await firebaseSignOut(auth);
      if (isMounted.current) {
        setUser(null);
        console.log("AuthProvider: Sign out successful");
      }
    } catch (error: any) {
      console.error("AuthProvider: Sign out error", error.message);
      throw new Error("Sign out failed. Please try again.");
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  const clearCurrentUserData = async () => {
    if (!user) {
      console.log("AuthProvider: No current user to clear");
      return;
    }

    console.log("AuthProvider: Clearing current user data", user.id);
    setLoading(true);
    try {
      await removeUserFromStorage(user.id);
      await deleteUserFromFirestore(user.id);
      if (auth.currentUser) {
        await firebaseSignOut(auth);
      }
      if (isMounted.current) {
        setUser(null);
        console.log(
          "AuthProvider: Cleared current user local and Firestore data",
        );
      }
    } catch (error: any) {
      console.error("AuthProvider: Error clearing current user data", error);
      throw new Error(
        "Could not clear current user data. Check logs and try again.",
      );
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        signOut,
        clearCurrentUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

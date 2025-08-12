"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { User, LoginCredentials, SignUpCredentials } from "@/lib/types";

interface AuthContextType {
  user: User | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  signup: (credentials: SignUpCredentials) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("chatflow_user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem("chatflow_user");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (credentials: LoginCredentials) => {
    // Mock API call
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        if (credentials.email && credentials.password) {
          const newUser: User = {
            id: `user-${Date.now()}`,
            email: credentials.email,
            name: credentials.email.split("@")[0],
          };
          localStorage.setItem("chatflow_user", JSON.stringify(newUser));
          setUser(newUser);
          router.push("/chat");
          resolve();
        } else {
          reject(new Error("Invalid credentials"));
        }
      }, 500);
    });
  };

  const signup = async (credentials: SignUpCredentials) => {
    // Mock API call
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        if (credentials.email && credentials.password) {
          const newUser: User = {
            id: `user-${Date.now()}`,
            email: credentials.email,
            name: credentials.email.split("@")[0],
          };
          localStorage.setItem("chatflow_user", JSON.stringify(newUser));
          setUser(newUser);
          router.push("/chat");
          resolve();
        } else {
          reject(new Error("Invalid sign up details"));
        }
      }, 500);
    });
  };

  const logout = () => {
    localStorage.removeItem("chatflow_user");
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        logout,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

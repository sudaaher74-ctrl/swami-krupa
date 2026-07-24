"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { toast } from "sonner";

interface User {
 id: string;
 name: string;
 email: string;
 role: string;
 avatar?: string;
 phone?: string;
}

interface AuthContextType {
 user: User | null;
 token: string | null;
 isLoading: boolean;
 login: (email: string, password: string) => Promise<void>;
 logout: () => void;
 isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
 const [user, setUser] = useState<User | null>({
 id: "admin-123",
 name: "Admin User",
 email: "admin@tms.com",
 role: "Admin",
 avatar: "https://ui-avatars.com/api/?name=Admin+User",
 });
 const [token, setToken] = useState<string | null>("mock_token");
 const [isLoading, setIsLoading] = useState(false);
 const router = useRouter();

 useEffect(() => {
 // BYPASS AUTHENTICATION FOR NOW
 // Automatically set the authorization header with a mock token
 api.defaults.headers.common["Authorization"] = `Bearer mock_token`;
 setIsLoading(false);
 }, []);

 const login = async (email: string, password: string) => {
 const { data } = await api.post("/auth/login", { email, password });
 const { token: newToken, data: userData } = data;
 setToken(newToken);
 setUser(userData);
 localStorage.setItem("tms_token", newToken);
 localStorage.setItem("tms_user", JSON.stringify(userData));
 api.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
 router.push("/dashboard");
 };

 const logout = () => {
 setUser(null);
 setToken(null);
 localStorage.removeItem("tms_token");
 localStorage.removeItem("tms_user");
 delete api.defaults.headers.common["Authorization"];
 router.push("/login");
 toast.success("Logged out successfully");
 };

 return (
 <AuthContext.Provider value={{ user, token, isLoading, login, logout, isAuthenticated: !!user }}>
 {children}
 </AuthContext.Provider>
 );
}

export const useAuth = () => useContext(AuthContext);

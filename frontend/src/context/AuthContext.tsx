import React, { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { authAPI } from "@/lib/api";
import type { User, AuthTokens } from "@/types";

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (username: string, password: string) => Promise<void>;
    logout: () => void;
    refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check if user is already logged in
        const checkAuth = async () => {
            const storedUser = localStorage.getItem("user");
            const accessToken = localStorage.getItem("access_token");

            if (storedUser && accessToken) {
                try {
                    // Verify token is still valid
                    await authAPI.verify(accessToken);
                    setUser(JSON.parse(storedUser));
                } catch (error) {
                    // Token is invalid, try to refresh
                    const refreshToken = localStorage.getItem("refresh_token");
                    if (refreshToken) {
                        try {
                            const response =
                                await authAPI.refresh(refreshToken);
                            localStorage.setItem(
                                "access_token",
                                response.access,
                            );
                            setUser(JSON.parse(storedUser));
                        } catch (refreshError) {
                            // Refresh failed, clear auth
                            localStorage.removeItem("user");
                            localStorage.removeItem("access_token");
                            localStorage.removeItem("refresh_token");
                            setUser(null);
                        }
                    }
                }
            }
            setIsLoading(false);
        };

        checkAuth();
    }, []);

    const login = async (username: string, password: string) => {
        try {
            const response: AuthTokens = await authAPI.login(
                username,
                password,
            );

            // Store tokens
            localStorage.setItem("access_token", response.access);
            localStorage.setItem("refresh_token", response.refresh);

            // Decode JWT to get user info (basic implementation)
            const tokenParts = response.access.split(".");
            const encodedPayload = tokenParts[1];
            const decodedPayload = JSON.parse(atob(encodedPayload));

            // Create user object from token
            const userData: User = {
                id: decodedPayload.user_id,
                username: username,
                email: "",
                first_name: "",
                last_name: "",
                is_staff: decodedPayload.is_staff || false,
            };

            // Store user data
            localStorage.setItem("user", JSON.stringify(userData));
            setUser(userData);
        } catch (error: any) {
            console.error("Login error:", error);
            throw new Error(error.response?.data?.detail || "Login failed");
        }
    };

    const logout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        setUser(null);
    };

    const refreshToken = async () => {
        const refresh = localStorage.getItem("refresh_token");
        if (!refresh) {
            throw new Error("No refresh token available");
        }

        try {
            const response = await authAPI.refresh(refresh);
            localStorage.setItem("access_token", response.access);
            if (response.refresh) {
                localStorage.setItem("refresh_token", response.refresh);
            }
        } catch (error) {
            logout();
            throw error;
        }
    };

    const value: AuthContextType = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshToken,
    };

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};

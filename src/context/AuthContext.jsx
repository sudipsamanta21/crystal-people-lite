
import { createContext, useContext, useState } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("crystal_user");

        try {
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            localStorage.removeItem("crystal_user");
            return null;
        }
    });

    const login = async (email, password) => {
        try {
            const normalizedEmail = email.trim().toLowerCase();

          
            if (password !== "123456") {
                return {
                    success: false,
                    message: "Invalid password",
                };
            }

        
            if (!isSupabaseConfigured || !supabase) {
                return {
                    success: false,
                    message: "Supabase URL or Anon Key is missing.",
                };
            }

           
            const { data, error } = await supabase
                .from("employees")
                .select("id, name, email, role")
                .eq("email", normalizedEmail)
                .maybeSingle();
            if (error) throw error;
            if (!data) {
                return {
                    success: false,
                    message: "Employee email not found",
                };
            }

            const loggedInUser = {
                id: data.id,
                name: data.name,
                email: data.email,
                role: data.role,
            };

            localStorage.setItem(
                "crystal_user",
                JSON.stringify(loggedInUser)
            );

            setUser(loggedInUser);

            return {
                success: true,
                user: loggedInUser,
            };

        } catch (error) {
            console.error("Login error:", error);

            return {
                success: false,
                message: error.message || "Login failed",
            };
        }
    };

    const logout = () => {
        localStorage.removeItem("crystal_user");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

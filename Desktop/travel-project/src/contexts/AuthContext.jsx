import { createContext, useContext, useState, useEffect } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);

  const getUserFromStorage = () => {
    const token = localStorage.getItem("auth_token");
    if (!token) return null;

    const keys = ["user_info", "admin_info", "hotel_info", "transport_info"];
    for (const key of keys) {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          const data = JSON.parse(raw);
          let role = "user";
          if (key === "admin_info") role = "admin";
          else if (key === "hotel_info") role = "hotel_manager";
          else if (key === "transport_info") role = "transport_manager";
          else role = "user";

          return { ...data, role };
        } catch (e) {
          console.error(`Error parsing ${key}:`, e);
          localStorage.removeItem(key);
        }
      }
    }
    return null;
  };

  useEffect(() => {
    const checkAuth = () => {
      const userData = getUserFromStorage();
      if (userData) {
        setUser(userData);
        setRole(userData.role);
      } else {
        localStorage.removeItem("auth_token");
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);

      // ✅ هون عدلنا — نجيب user object من الباك اند
      const { token, role, user } = response.data || response;
      const id = user?.id;
      const name = user?.username;

      if (!token || !role || !id) {
        throw new Error("بيانات الدخول غير مكتملة");
      }

      localStorage.setItem("auth_token", token);

      const userInfo = { id, name };
      let storageKey;
      switch (role) {
        case "admin":
          storageKey = "admin_info";
          break;
        case "hotel_manager":
          storageKey = "hotel_info";
          break;
        case "transport_manager":
          storageKey = "transport_info";
          break;
        default:
          storageKey = "user_info";
      }
      localStorage.setItem(storageKey, JSON.stringify(userInfo));

      const userData = { ...userInfo, role };
      setUser(userData);
      setRole(role);

      return { success: true, data: { token, role, id, name } };
    } catch (error) {
      const errorMsg = error.response?.data?.message || "فشل تسجيل الدخول";
      return { success: false, error: errorMsg };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authService.register(userData);
      return { success: true, data: response };
    } catch (error) {
      const errorMsg = error.response?.data?.message || "فشل التسجيل";
      return { success: false, error: errorMsg };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_info");
      localStorage.removeItem("admin_info");
      localStorage.removeItem("hotel_info");
      localStorage.removeItem("transport_info");
      setUser(null);
      setRole(null);
    }
  };

  const verifyEmail = async (email, code) => {
    try {
      const response = await authService.verifyEmail(email, code);
      return { success: true, data: response };
    } catch (error) {
      const errorMsg = error.response?.data?.message || "فشل التحقق";
      return { success: false, error: errorMsg };
    }
  };

  const forgotPassword = async (email) => {
    try {
      const response = await authService.forgotPassword(email);
      return { success: true, message: response.message };
    } catch (error) {
      const errorMsg = error.response?.data?.message || "فشلت العملية";
      return { success: false, error: errorMsg };
    }
  };

  const resetPassword = async (email, code, password, passwordConfirmation) => {
    try {
      const response = await authService.resetPassword(
        email,
        code,
        password,
        passwordConfirmation
      );
      return { success: true, message: response.message };
    } catch (error) {
      const errorMsg = error.response?.data?.message || "فشلت إعادة التعيين";
      return { success: false, error: errorMsg };
    }
  };

  const verifyCode = async (email, code) => {
    try {
      const response = await authService.verifyCode(email, code);
      return { success: true, data: response };
    } catch (error) {
      const errorMsg = error.response?.data?.message || "كود غير صحيح";
      return { success: false, error: errorMsg };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,
        login,
        register,
        logout,
        verifyEmail,
        forgotPassword,
        verifyCode,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
import React, { createContext, useState, useEffect, useContext } from "react";
import { syncUserData } from "./auth";
import { encryptStorage } from "../utils/storage";
import Loading_Component from "../components/loading";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [enroll, setEnroll] = useState(null);
  const [evaluations, setEvaluations] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedUser = localStorage.getItem("user");
      const enrollment = localStorage.getItem("enrollment");
      const evaluations = localStorage.getItem("evaluations");
      if (storedUser) {
        // 1. โหลดข้อมูลเก่าจากเครื่องขึ้นมาแสดงก่อนทันที
        const localData = JSON.parse(storedUser);
        setUser(localData);

        setEnroll(JSON.parse(enrollment));
        setEvaluations(JSON.parse(evaluations));

        setIsLoggedIn(true);

        try {
          // 2. 🚀 สั่ง Sync ข้อมูลล่าสุดจาก Database (คอร์สใหม่, สิทธิ์การใช้งาน)
          console.log("Syncing user data on refresh...");
          const updatedUser = await syncUserData();
          console.log("Updated user data after sync:", updatedUser);

          if (updatedUser) {
            setUser(updatedUser.user); // อัปเดต state เป็นข้อมูลปัจจุบันที่สุด
            setEnroll(updatedUser.enroll); // อัปเดต enrollment ด้วยข้อมูลใหม่
            setEvaluations(updatedUser.evaluations); // อัปเดต evaluations ด้วยข้อมูลใหม่
          }
        } catch (error) {
          console.error("Sync on refresh failed:", error);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const loginState = (userData) => {
    setUser(userData.user);
    setEnroll(userData.enroll);
    setEvaluations(userData.evaluations);
    setIsLoggedIn(true);
  };

  const logoutState = () => {
    encryptStorage.removeItem("accessToken");
    encryptStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    localStorage.removeItem("enrollment");
    localStorage.removeItem("evaluations");
    setUser(null);
    setEnroll(null);
    setEvaluations(null);
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        enroll,
        evaluations,
        isLoggedIn,
        loginState,
        logoutState,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

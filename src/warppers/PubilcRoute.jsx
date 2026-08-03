import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PublicRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>; // หรือ spinner สวยๆ
  }

  // 🚀 ถ้า Login แล้ว แต่ดันจะเข้าหน้า Login/Register ให้ดีดไปหน้าแรก
  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default PublicRoute;

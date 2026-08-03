// src/wrapper/AdminRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; // สมมติว่ามี hook นี้
import Swal from "sweetalert2";

const AdminRoute = ({ children }) => {
  const { user, loading, isLoggedIn } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!user || user.role !== "Admin") {


    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;

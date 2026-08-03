import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"; // สมมติว่ามี hook นี้
import Loading_Component from "../components/loading";

const UserRoute = ({ children }) => {
  const { user, enroll, loading, isLoggedIn } = useAuth();
  console.log("UserRoute - user:", user);
  console.log("UserRoute - enroll:", enroll);
  console.log("UserRoute - loading:", loading);
  console.log("UserRoute - isLoggedIn:", isLoggedIn);

  if (loading) {
    return <Loading_Component isLoading={loading} />;
  }
  if (!user || !isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default UserRoute;

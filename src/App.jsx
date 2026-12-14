import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PrivateRoute } from "./function/auth.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

// ===== component =====
import Navbar from "./components/Navbar";
import Banner from "./components/Banner";
import Footer from "./components/Footer"; // ➕ Footer

// === page ===
import Home from "./page/home";
import Login from "./page/login";
import Register from "./page/register";
import HomeFrom from "./page/Forms/form_page";
import Regis_Forms from "./page/Forms/regis_forms";
import ManagePage from "./page/Manage/manage";
import AddEvents from "./page/Manage/add_event";
import Add_evaluation from "./components/Manage/evaluations/add_evaluation";
import Edit_evaluation from "./components/Manage/evaluations/edit_evaluation";
import UpdateEvents from "./page/Manage/update_events";
import FindEnrollment from "./page/Forms/findenrollment";
import ManageEnrollmentPage from "./page/Manage/manageEnrollment";
import Profile from "./page/profile";
import List_Evaluation from "./components/Forms/evaluations/Listevaluations.jsx";
import Evaluation_form from "./components/Forms/evaluations/evaluations";
import ForgetPassword from "./components/forgetpass";
import ChangePassword from "./components/profile/change_pass";
import Promote_page from "./components/Manage/promote/promote_page";
import Send_Certificate from "./components/Manage/promote/send_certificate";
import SitemapPage from "./page/sitemap"; // ➕ หน้า Sitemap

// ==== wrapper ===
import PublicRoute from "./warppers/PubilcRoute.jsx";
import UserRoute from "./warppers/UserRoutes.jsx";
import AdminRoute from "./warppers/adminRoute.jsx";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* <Banner /> */}
        <Navbar />

        <Routes>
          {/* <Route path="/" element={<Home />} /> */}

          <Route path="/" element={<HomeFrom />} />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />
          <Route
            path="/forgetpassword"
            element={
              <PublicRoute>
                <ForgetPassword />
              </PublicRoute>
            }
          />
          {/* หน้าที่ใครก็เข้าได้ */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          <Route
            path="/regis_forms"
            element={
              <UserRoute>
                <Regis_Forms />
              </UserRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <UserRoute>
                <Profile />
              </UserRoute>
            }
          />
          <Route
            path="/Changepassword"
            element={
              <UserRoute>
                <ChangePassword />
              </UserRoute>
            }
          />

          <Route
            path="/find_enroll"
            element={
              <UserRoute>
                <FindEnrollment />
              </UserRoute>
            }
          />

          {/* ➕ Sitemap: เข้าได้เฉพาะผู้ใช้ที่ login แล้ว */}
          <Route
            path="/sitemap"
            element={
              <UserRoute>
                <SitemapPage />
              </UserRoute>
            }
          />

          {/* กลุ่มหน้าที่ต้อง Login ก่อนเท่านั้น (Protected Routes) */}
          {/* <Route element={<PrivateRoute />}> */}
          <Route
            path="/manage"
            element={
              <AdminRoute>
                <ManagePage />
              </AdminRoute>
            }
          />
          <Route
            path="/manage/add_event"
            element={
              <AdminRoute>
                <AddEvents />
              </AdminRoute>
            }
          />
          <Route
            path="/manage/update_event"
            element={
              <AdminRoute>
                <UpdateEvents />
              </AdminRoute>
            }
          />
          <Route
            path="/manage/manage_enrollment"
            element={
              <AdminRoute>
                <ManageEnrollmentPage />
              </AdminRoute>
            }
          />
          <Route
            path="/manage/add_evaluation"
            element={
              <AdminRoute>
                <Add_evaluation />
              </AdminRoute>
            }
          />
          <Route
            path="/manage/edit_evaluation"
            element={
              <AdminRoute>
                <Edit_evaluation />
              </AdminRoute>
            }
          />

          {/* ============== Route Evaluations ============== */}
          <Route
            path="/ListEvaluations"
            element={
              <UserRoute>
                <List_Evaluation />
              </UserRoute>
            }
          />
          <Route
            path="/Form_evaluation"
            element={
              <UserRoute>
                <Evaluation_form />
              </UserRoute>
            }
          />

          {/* ============== Route Promote ============== */}
          <Route
            path="/promote/:eventId"
            element={
              <UserRoute>
                <Promote_page />
              </UserRoute>
            }
          />
          <Route
            path="/certificate/:eventId"
            element={
              <UserRoute>
                <Send_Certificate />
              </UserRoute>
            }
          />
          {/* </Route> */}
        </Routes>

        {/* ➕ Footer แสดงทุกหน้า (อยู่ใน BrowserRouter และ AuthProvider จึงใช้ Link/useAuth ได้) */}
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

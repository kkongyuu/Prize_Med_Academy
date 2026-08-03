import { api } from "./api";
import { encryptStorage } from "../utils/storage";
import { useAuth } from "../context/AuthContext";
import { getAuthHeader, withAuthRetry, syncUserData } from "../context/auth";
import axios from "axios";

export const login = async (email, password) => {
  try {
    const response = await api.post("/login", { email, password });

    console.log("response data: ", response);
    if (response.data.accessToken) {
      // 1. เก็บ Tokens ทั้งหมดลงใน Storage ที่มีการเข้ารหัส
      encryptStorage.setItem("accessToken", response.data.accessToken);
      encryptStorage.setItem("refreshToken", response.data.refreshToken); // เก็บตามที่คุณต้องการ
      localStorage.setItem("user", JSON.stringify(response.data.user));
      localStorage.setItem("enrollment", JSON.stringify(response.data.enroll));
      localStorage.setItem(
        "evaluations",
        JSON.stringify(response.data.evaluations),
      ); // เก็บ evaluations ด้วย
    }

    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error("Network Error");
  }
};

export const register = async (formData) => {
  try {
    const response = await api.post("/register", formData);
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : new Error("Network Error");
  }
};

export const sendOTP = async (email) => {
  try {
    const response = await api.post("/send-otp", { email });
    return response.data;
  } catch (error) {
    console.error("Error sending OTP:", error);
    throw error.response ? error.response.data : error;
  }
};

export const forgetPassword = async (email, newPassword) => {
  try {
    const response = await api.post("/forgotPassword", {
      email_address: email,
      newPassword,
    });
    return response.data;
  } catch (error) {
    console.error("Error resetting password:", error);
    throw error.response ? error.response.data : error;
  }
};

export const changePassword = async (email, oldPassword, newPassword) => {
  try {
    const response = await withAuthRetry(() =>
      api.post(
        "/changePassword",
        {
          email_address: email,
          oldPassword,
          newPassword,
        },
        getAuthHeader(),
      ),
    );
    return response.data;
  } catch (error) {
    console.error("Error changing password:", error);
    throw error.response ? error.response.data : error;
  }
};

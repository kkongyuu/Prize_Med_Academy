import { api } from "../function/api";
import { encryptStorage } from "../utils/storage";

// 1. ปรับการดึง Header ให้ดึงค่าใหม่สดเสมอเมื่อถูกเรียก
export const getAuthHeader = () => {
  const token = encryptStorage.getItem("accessToken");
  // console.log("Current Token in Storage:", token); // เช็กว่ามีค่าจริงๆ ไหม
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const refreshAccessToken = async () => {
  try {
    const response = await api.post("/refreshToken", {
      refreshToken: encryptStorage.getItem("refreshToken"),
    });

    const { accessToken, refreshToken, user } = response.data;

    // ✅ อัปเดต Tokens และข้อมูล User ล่าสุด
    // console.log("refresh Token: ", refreshToken);
    encryptStorage.setItem("accessToken", accessToken);
    encryptStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("user", JSON.stringify(user));

    console.log("Refresh Token Success:", response.data);
  } catch (error) {
    // ✅ เรียกใช้ forceLogout แทน useAuth
    forceLogout();
    throw error;
  }
};

export const forceLogout = () => {
  // console.log("force Logout");
  encryptStorage.removeItem("accessToken");
  encryptStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
  window.location.href = "/login"; // 👈 เปลี่ยนเป็น path หน้าล็อกอินของคุณ
};

export const syncUserData = async () => {
  try {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return null;

    const userData = JSON.parse(storedUser);

    // ใช้ withAuthRetry เพื่อความปลอดภัยเรื่อง Token
    // console.log("user_id :", userData.user_id);
    const response = await withAuthRetry(() =>
      api.post("/syncUser", { user_id: userData.user_id }, getAuthHeader()),
    );

    // อัปเดต localStorage ด้วยข้อมูลล่าสุดจาก DB
    if (response.data.status === "success") {
      localStorage.setItem("user", JSON.stringify(response.data.user));
      localStorage.setItem("enrollment", JSON.stringify(response.data.enroll));
      localStorage.setItem(
        "enrollment",
        JSON.stringify(response.data.evaluations),
      );
    }

    return response.data;
  } catch (error) {
    console.error("Sync User Failed:", error);
    throw error;
  }
};

export const withAuthRetry = async (apiCall) => {
  try {
    return await apiCall();
  } catch (error) {
    // ปกติ JWT มักส่ง 401 (Unauthorized) หรือ 403 (Forbidden)
    if (error.response?.status === 403 || error.response?.status === 401) {
      console.log("Token expired, attempting refresh...");
      try {
        await refreshAccessToken();
        return await apiCall();
      } catch (refreshError) {
        throw refreshError;
      }
    }
    throw error;
  }
};

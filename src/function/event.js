import { api } from "./api";
import { encryptStorage } from "../utils/storage";
import { getAuthHeader, withAuthRetry } from "../context/auth";

export const refreshAccessToken = async () => {
  try {
    const response = await api.post("/refreshToken", {
      refreshToken: encryptStorage.getItem("refreshToken"),
    });

    const { accessToken } = response.data;

    // เก็บ Access Token ใหม่ลง Storage
    encryptStorage.setItem("accessToken", accessToken);

    return accessToken;
  } catch (error) {
    console.error("Refresh Token Failed:", error.response?.data);
    // ถ้า Refresh ไม่ได้ (เช่น Refresh Token ใน Cookie หมดอายุด้วย)
    // ต้องให้ Logout หรือเด้งไปหน้า Login
    encryptStorage.removeItem("accessToken");
    window.location.href = "/login";
    throw error;
  }
};

export const getEvent = async () => {
  try {
    console.log("BASE_URL_API:", import.meta.env.VITE_BASE_URL_API);
    const response = await api.get("/getAllEvents");
    // console.log("Event data:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error fetching events:", error);
    throw error;
  }
};

// --- ปรับวิธีเรียกใช้ใน Export Functions ---
export const createEvent = async (eventData) => {
  return withAuthRetry(() =>
    api.post("/createEvent", eventData, getAuthHeader()),
  );
};

export const updateEvent = async (eventId, updatedData) => {
  return withAuthRetry(() =>
    api.post(`/updateEvent/${eventId}`, updatedData, getAuthHeader()),
  );
};

export const deleteEvent = async (eventId) => {
  return withAuthRetry(() =>
    api.delete(`/deleteEvent/${eventId}`, getAuthHeader()),
  );
};

export const manageEnrollments = async (eventId) => {
  return withAuthRetry(() =>
    api.get(`/manageEnrollments/${eventId}`, getAuthHeader()),
  );
};

export const updateEnrollmentStatus = async (data) => {
  return withAuthRetry(() =>
    api.post("/updateEnrollmentPayment", data, getAuthHeader()),
  );
};

export const createEvaluation = async (evaluationData) => {
  return withAuthRetry(() =>
    api.post("/Create_Evaluation", evaluationData, getAuthHeader()),
  );
};

export const getEvaluation = async () => {
  return withAuthRetry(() => api.get(`/get_Evaluations`, getAuthHeader()));
};

export const DeleteEvaluation = async (id) => {
  console.log("Deleting evaluation with ID:", id);
  return withAuthRetry(() =>
    api.post("/Delete_Evaluation", { evaluation_id: id }, getAuthHeader()),
  );
};

export const EditEvaluation = async (evaluationData) => {
  return withAuthRetry(() =>
    api.post("/Update_Evaluation", evaluationData, getAuthHeader()),
  );
};

export const collectEvaluation = async (evaluationData) => {
  return withAuthRetry(() =>
    api.post("/collect_Evaluation", evaluationData, getAuthHeader()),
  );
};

export const getEvaluationResults = async (payload) => {
  return withAuthRetry(() =>
    api.post(`/get_Evaluation_Results`, payload, getAuthHeader()),
  );
};

export const sendInviteEmail = async (event_data, emails) => {
  const payload = {
    event_data,
    emails,
  };

  try {
    const response = await withAuthRetry(() =>
      api.post("/sendInviteEmail", payload, getAuthHeader()),
    );
    return response.data;
  } catch (error) {
    console.error(
      "sendInviteEmail Error:",
      error.response?.data || error.message,
    );
    // โยน error ต่อให้ผู้เรียกจัดการ (เช่นแสดง Swal)
    throw error;
  }
};

import { api, api_product } from "./api";
import { encryptStorage } from "../utils/storage";
import { getAuthHeader, withAuthRetry } from "../context/auth";

export const createUrlTemplate = async (file) => {
  try {
    const response = await withAuthRetry(() =>
      api.post("/manage/create-template", file, getAuthHeader()),
    );
    return response.data;
  } catch (e) {
    console.error("Error creating URL template:", e);
    throw e;
  }
};

export const getTemplate = async () => {
  try {
    const response = await withAuthRetry(() =>
      api.get("/manage/get-template", getAuthHeader()),
    );
    return response.data;
  } catch (e) {
    console.error("Error fetching templates:", e);
    throw e;
  }
};

export const enrollmentEvent_id = async (event_id) => {
  try {
    const response = await withAuthRetry(() =>
      api.get(`/findAllEnrollmentsEvents/${event_id}`, getAuthHeader()),
    );
    return response.data.data;
  } catch (e) {
    console.error("Error fetching enrollment event:", e);
    throw e;
  }
};

export const createCertificate = async (payload) => {
  try {
    const response = await withAuthRetry(() =>
      api.post("/createCertificate", payload, getAuthHeader()),
    );
    return response.data;
  } catch (e) {
    console.error("Error creating and sending certificate:", e);
    throw e;
  }
};

export const sendCertificate = async (payload) => {
  try {
    const response = await withAuthRetry(() =>
      api.post("/sendCertificateEmail", payload, getAuthHeader()),
    );
    return response.data;
  } catch (e) {
    console.error("Error sending certificate:", e);
    throw e;
  }
};

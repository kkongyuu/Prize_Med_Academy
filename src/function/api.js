import axios from "axios";

export const api = axios.create({
  // baseURL: "https://api.prizemedacademy.com/api",
  baseURL: import.meta.env.VITE_BASE_URL_API,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

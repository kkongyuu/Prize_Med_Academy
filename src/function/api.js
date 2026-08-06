import axios from "axios";

export const api = axios.create({
  // baseURL: "https://api.prizemedacademy.com/api",
  // baseURL: import.meta.env.VITE_BASE_URL_API,
  baseURL: import.meta.env.VITE_BASE_PRODUCTION,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const api_product = axios.create({
  // baseURL: "https://api.prizemedacademy.com/api",
  baseURL: import.meta.env.VITE_BASE_PRODUCTION,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

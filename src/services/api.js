import axios from "axios";
import { encryptPayload, decryptData } from "../utils/crypto";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  // withCredentials:true,
});

// 🔐 request interceptor (encrypt)
api.interceptors.request.use((config) => {
  const token= localStorage.getItem("adminToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
return config;
});

api.interceptors.request.use((config) => {  

  if (config.method === "post" || config.method === "put") {

    // FormData (image upload)
    if (config.data instanceof FormData) {
      const raw = JSON.parse(config.data.get("data"));
      const encrypted = encryptPayload(raw);
      config.data.set("data", JSON.stringify(encrypted));
    } 
    else {
      config.data = encryptPayload(config.data);
    }
  }
  return config;
});

// 🔓 response interceptor (decrypt)
api.interceptors.response.use(
  (res) => {
    if (res.data.iv) {
      res.data = decryptData(res.data);
    }
    console.log("res", res.data);
    
    return res;
  },
  (err) => {

    if (err.response?.status === 401) {
      localStorage.removeItem("adminToken");
      window.location.href = "/admin/login";
    }
    

    return Promise.reject(err);
  }
);

export default api;
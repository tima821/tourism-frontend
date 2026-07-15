import axios from "axios";
import toast from "react-hot-toast";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://barbecue-utilize-feast.ngrok-free.dev/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "ngrok-skip-browser-warning": "true",
    "X-Requested-With": "XMLHttpRequest",
  },
});

// ✅ الإصلاح: كان يقرأ المفتاح "token" بينما AuthContext.jsx و Login.jsx
// يستخدمان "auth_token" لتخزين التوكن الفعلي. النتيجة: أي مستخدم دخل عبر شاشة
// تسجيل الدخول العادية (Login.jsx) قد لا يُرفَق توكنه في الطلبات، أو العكس حسب
// المسار. تم توحيد المفتاح على "auth_token" في كل الملفات ذات الصلة
// (api/axios.js، AuthContext.jsx، Login.jsx، emailVerification.jsx، authService.js).
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 403) {
      toast.error("ليس لديك صلاحية للقيام بهذا الإجراء");
    } else if (error.response?.status === 404) {
      toast.error("المورد المطلوب غير موجود");
    } else if (error.response?.status === 422) {
      const errors = error.response?.data?.errors;
      if (errors) {
        Object.values(errors).forEach((err) => {
          if (Array.isArray(err)) {
            err.forEach((msg) => toast.error(msg));
          } else if (typeof err === "string") {
            toast.error(err);
          }
        });
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      }
    } else if (error.response?.status >= 500) {
      toast.error("خطأ في الخادم، حاول لاحقاً");
    } else if (!error.response) {
      toast.error("فشل الاتصال بالخادم");
    }
    return Promise.reject(error);
  }
);

export default api;

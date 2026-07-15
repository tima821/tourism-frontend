import { Routes, Route, Navigate } from "react-router-dom";
import CssBaseline from "@mui/material/CssBaseline";
import { Toaster } from "react-hot-toast";
import { useAuth } from "./contexts/AuthContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import { AppProvider } from "./contexts/AppContext";

// مكونات عامة
import Login from "./components/login";
import SignUp from "./components/signup";
import EmailVerification from "./components/emailVerification";
import ForgetPassword from "./components/forgetpassword";
import ResetPassword from "./components/resetpassword";
import LoadingSpinner from "./components/common/LoadingSpinner";

// مكونات التخطيط
import RootLayout from "./components/Layout/RootLayout";
import DashboardLayout from "./components/Layout/DashboardLayout";
import HotelDashboardLayout from "./components/Layout/HotelDashboardLayout";
import TransportDashboardLayout from "./components/Layout/TransportDashboardLayout";

// صفحات المستخدم
import UserHome from "./components/UserHome";
import TripsList from "./pages/user/TripsList";
import TripDetails from "./pages/user/TripDetails";
import MyBookings from "./pages/user/MyBookings";

// صفحات الآدمن
import Dashboard from "./pages/admin/Dashboard";
import TripsManagement from "./pages/admin/TripsManagement";
import HotelsManagement from "./pages/admin/HotelsManagement";
import TransportsManagement from "./pages/admin/TransportsManagement";
import UserRequests from "./pages/admin/UserRequests";
import UserManagement from "./pages/admin/UserManagement";
import UserRequestsDetails from "./pages/admin/UserRequestsDetails";

// صفحات مدير الفندق
import HotelDashboard from "./pages/hotel/HotelDashboard";
import HotelNotifications from "./pages/hotel/HotelNotifications";
import HotelBookings from "./pages/hotel/HotelBookings";

// صفحات شركات النقل
import TransportDashboard from "./pages/transport/TransportDashboard";
import TransportNotifications from "./pages/transport/TransportNotifications";
import TransportBookings from "./pages/transport/TransportBookings";

// حماية المسارات
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, role, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  
  if (allowedRoles && !allowedRoles.includes(role)) {
    // إعادة توجيه حسب الدور الحالي
    if (role === 'admin') return <Navigate to="/dashboard" replace />;
    if (role === 'hotel_manager') return <Navigate to="/hotel-dashboard" replace />;
    if (role === 'transport_manager') return <Navigate to="/transport-dashboard" replace />;
    return <Navigate to="/home" replace />;
  }
  return children;
};

function App() {
  return (
    <AppProvider>
      <CssBaseline />
      <Toaster position="top-center" reverseOrder={false} />
      <NotificationProvider>
        <Routes>
          {/* المسارات العامة */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/email-verification" element={<EmailVerification />} />
          <Route path="/forgot" element={<ForgetPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* مسارات المستخدم العادي */}
          <Route element={<RootLayout />}>
            <Route path="/home" element={<UserHome />} />
            <Route path="/home/trips" element={<TripsList />} />
            <Route
              path="/home/trips/:id"
              element={
                <ProtectedRoute>
                  <TripDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute>
                  <MyBookings />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* مسارات الآدمن */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="trips" element={<TripsManagement />} />
            <Route path="hotels" element={<HotelsManagement />} />
            <Route path="transport" element={<TransportsManagement />} />
            <Route path="requests" element={<UserRequests />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="user-requests/:userId" element={<UserRequestsDetails />} />
          </Route>

          {/* مسارات مدير الفندق */}
          <Route
            path="/hotel-dashboard"
            element={
              <ProtectedRoute allowedRoles={['hotel_manager']}>
                <HotelDashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<HotelDashboard />} />
            <Route path="notifications" element={<HotelNotifications />} />
            <Route path="bookings" element={<HotelBookings />} />
          </Route>

          {/* مسارات مدير النقل */}
          <Route
            path="/transport-dashboard"
            element={
             // <ProtectedRoute allowedRoles={['transport_manager']}>
                <TransportDashboardLayout />
              //</ProtectedRoute>
            }
          >
            <Route index element={<TransportDashboard />} />
            <Route path="notifications" element={<TransportNotifications />} />
            <Route path="bookings" element={<TransportBookings />} />
          </Route>

          <Route path="*" element={<h2>404 - الصفحة غير موجودة</h2>} />
        </Routes>
      </NotificationProvider>
    </AppProvider>
  );
}

export default App;
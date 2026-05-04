import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "../shared/components/ProtectedRoute";
import MainLayout from "../shared/layouts/MainLayout";
import AdminLayout from "../shared/layouts/AdminLayout";

import HomePage from "../pages/frontend/HomePage";
import RoomsPage from "../pages/frontend/RoomsPage";
import BookingPage from "../pages/frontend/BookingPage";
import BookingTrackingPage from "../pages/frontend/BookingTrackingPage";
import CafePage from "../pages/frontend/CafePage";
import LoginPage from "../pages/frontend/LoginPage";
import RegisterPage from "../pages/frontend/RegisterPage";

import AdminPage from "../pages/backend/AdminPage";
import ReportPage from "../pages/backend/ReportPage";
import PaymentPage from "../pages/backend/PaymentPage";
import BookingsPage from "../pages/backend/BookingsPage";
import RoomTypesPage from "../pages/backend/RoomTypesPage";
import RoomNumberPage from "../pages/backend/RoomNumberPage";
import UsersPage from "../pages/backend/UsersPage";

const AppRouter = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/rooms" element={<RoomsPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/booking-tracking" element={<BookingTrackingPage />} />
        <Route path="/cafe" element={<CafePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route
        element={
          <ProtectedRoute requireAdmin>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/reports" element={<ReportPage />} />
        <Route path="/admin/bookings" element={<BookingsPage />} />
        <Route path="/admin/payment" element={<PaymentPage />} />
        <Route path="/admin/room-types" element={<RoomTypesPage />} />
        <Route path="/admin/room-number" element={<RoomNumberPage />} />
        <Route path="/admin/users" element={<UsersPage />} />
      </Route>
    </Routes>
  );
};

export default AppRouter;

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/Topbar";
import ProtectedRoute from "@/components/ProtectedRoute";

import ViewDashboard from "@/views/ViewDashboard";
import ViewUsers from "@/views/ViewUsers";
import ViewBookings from "@/views/ViewBookings";
import ViewGPSTracking from "@/views/ViewGPSTracking";
import ViewProducts from "@/views/ViewProducts";
import ViewServices from "@/views/ViewServices";
import LoginPage from "@/views/Loginpage";

const MainNavigator: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* ===== PUBLIC ROUTES ===== */}
        <Route path="/login" element={<LoginPage />} />

        {/* ===== PROTECTED ROUTES ===== */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div style={{ display: "flex", height: "100vh" }}>
                <Sidebar />
                <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                  <TopBar />
                  <div style={{ flex: 1, padding: 20, overflowY: "auto" }}>
                    <Routes>
                      <Route path="/" element={<Navigate to="/dashboard" replace />} />
                      <Route path="dashboard" element={<ViewDashboard />} />
                      <Route path="users" element={<ViewUsers />} />
                      <Route path="appointments" element={<ViewBookings />} />
                      <Route path="rescuemonitoring" element={<ViewGPSTracking />} />
                      <Route path="products" element={<ViewProducts />} />
                      <Route path="services" element={<ViewServices />} />

                      {/* fallback */}
                      <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                  </div>
                </div>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default MainNavigator;
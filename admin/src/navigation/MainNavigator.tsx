import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/Topbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import PageWrapper from "@/components/PageWrapper";

import ViewDashboard from "@/views/ViewDashboard";
import ViewUsers from "@/views/ViewUsers";
import ViewBookings from "@/views/ViewBookings";
import ViewGPSTracking from "@/views/ViewGPSTracking";
import ViewProducts from "@/views/ViewProducts";
import ViewServices from "@/views/ViewServices";
import LoginPage from "@/views/Loginpage";

const ProtectedLayout: React.FC = () => {
  const location = useLocation();

  return (
    <ProtectedRoute>
      <div style={{ display: "flex", height: "100vh" }}>
        <Sidebar />
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <TopBar />
          <div style={{ flex: 1, overflowY: "auto" }}>
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route
                  path="dashboard"
                  element={
                    <PageWrapper>
                      <ViewDashboard />
                    </PageWrapper>
                  }
                />
                <Route
                  path="users"
                  element={
                    <PageWrapper>
                      <ViewUsers />
                    </PageWrapper>
                  }
                />
                <Route
                  path="appointments"
                  element={
                    <PageWrapper>
                      <ViewBookings />
                    </PageWrapper>
                  }
                />
                <Route
                  path="rescuemonitoring"
                  element={
                    <PageWrapper>
                      <ViewGPSTracking />
                    </PageWrapper>
                  }
                />
                <Route
                  path="products"
                  element={
                    <PageWrapper>
                      <ViewProducts />
                    </PageWrapper>
                  }
                />
                <Route
                  path="services"
                  element={
                    <PageWrapper>
                      <ViewServices />
                    </PageWrapper>
                  }
                />

                {/* fallback */}
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const routeKey = location.pathname === "/login" ? "/login" : "/app";

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={routeKey}>
        {/* ===== PUBLIC ROUTES ===== */}
        <Route
          path="/login"
          element={
            <PageWrapper>
              <LoginPage />
            </PageWrapper>
          }
        />

        {/* ===== PROTECTED ROUTES ===== */}
        <Route path="/*" element={<ProtectedLayout />} />
      </Routes>
    </AnimatePresence>
  );
};

const MainNavigator: React.FC = () => {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
};

export default MainNavigator;

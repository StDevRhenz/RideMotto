import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import TopBar from "../components/Topbar";

import ViewDashboard from "../views/ViewDashboard";
import ViewUsers from "../views/ViewUsers";
import ViewBookings from "../views/ViewBookings";
import ViewGPSTracking from "../views/ViewGPSTracking";
import ViewProducts from "../views/ViewProducts";
import ViewServices from "../views/ViewServices";
import LoginPage from "../views/Loginpage";

const MainNavigator: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>

        {/* <Route path="/" element={<Navigate to="/login" replace />} /> */}

        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/*"
          element={
            <div style={{ display: "flex", height: "100vh" }}>
              <Sidebar />
              <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <TopBar />
                <div style={{ flex: 1, padding: 20, overflowY: "auto" }}>
                  <Routes>
                    <Route 
                    path="dashboard" 
                    element={<ViewDashboard />} 
                    />

                    <Route 
                    path="users" 
                    element={<ViewUsers />} 
                    />
                    <Route 
                    path="bookings" 
                    element={<ViewBookings />} 
                    />
                    <Route 
                    path="gps" 
                    element={<ViewGPSTracking />} 
                    />
                    <Route 
                    path="products" 
                    element={<ViewProducts />} 
                    />
                    <Route 
                    path="services" 
                    element={<ViewServices />} />
                    
                    {/* <Route path="*" element={<Navigate to="/login" replace />} /> */}
                  </Routes>
                </div>
              </div>
            </div>
          }
        />

      </Routes>
    </BrowserRouter>
  );
};

export default MainNavigator;
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "../components/Sidebar";

import ViewDashboard from "../views/ViewDashboard";
import ViewUsers from "../views/ViewUsers";
import ViewBookings from "../views/ViewBookings";
import ViewGPSTracking from "../views/ViewGPSTracking";
// import ViewInventory from "../views/ViewInventory";
import ViewProducts from "../views/ViewProducts";
import ViewServices from "../views/ViewServices";

import TopBar from "../components/Topbar";

const MainNavigator: React.FC = () => {
  return (
    <BrowserRouter>
      <div style={{ display: "flex", height: "100vh" }}>
        <Sidebar />
        
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <TopBar />

          <div style={{ flex: 1, padding: 20, overflowY: "auto" }}>
            <Routes>

              <Route 
              path="/" 
              element={<ViewDashboard />} 
              />

              <Route 
              path="/users" 
              element={<ViewUsers />} 
              />

              <Route 
              path="/bookings" 
              element={<ViewBookings />} 
              />

              <Route 
              path="/gps" 
              element={<ViewGPSTracking />} 
              />

              <Route 
              path="/products" 
              element={<ViewProducts />} 
              />

              <Route 
              path="/services" 
              element={<ViewServices />} 
              />
              
              
            </Routes>
          </div>
        </div>

      </div>
    </BrowserRouter>

  );
};

export default MainNavigator;

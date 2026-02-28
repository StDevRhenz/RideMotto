import { Link, useLocation } from "react-router-dom";
import Logo from '../assets/logo.svg';

import ActiveDashboard from '../assets/SideBar/Activedashboard.svg';
import ActiveBooking from '../assets/SideBar/Activebookings.svg';
import ActiveProducts from '../assets/SideBar/Activeproducts.svg';
import ActiveGps from '../assets/SideBar/Activegps.svg';
import ActiveUsers from '../assets/SideBar/Activeusers.svg';


import InactiveDashboard from '../assets//SideBar/Inactivedashboard.svg';
import InactiveBooking from '../assets/SideBar/Inactivebookings.svg';
import InactiveProducts from '../assets/SideBar/Inactiveproducts.svg';
import InactiveGps from '../assets/SideBar/Inactivegps.svg';
import InactiveUsers from '../assets/SideBar/Inactiveusers.svg';



const Sidebar: React.FC = () => {
  const location = useLocation();

  const getStyle = (path: string) => {
    return location.pathname === path ? "bold" : "normal";
  };

  return (
    <nav
      style={{
        width: 300,
        height: "100vh",
        padding: 20,
        backgroundColor: "#fff",
        boxShadow: "2px 0 10px rgba(0,0,0,0.1)",
        borderRight: "1px solid #e0e0e0",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, textDecoration: 'none' }}>
        <img
          src={Logo}
          alt="Logo"
          style={{ width: 50, height: 50 }}
        />
        <h1 style={{ margin: 0, color: "#2F398A" }}>RIDEMOTO</h1>
      </Link>

      <h3 style={{ color: "#828181", marginBottom: 5 }}>Admin Dashboard</h3>
      <hr style={{ border: "1px solid #e0e0e0", marginBottom: 20 }} />

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        
        <Link to="/" 
        style={{ fontWeight: getStyle("/"), display: "flex", alignItems: "center", gap: 10, marginBottom: 20, textDecoration: 'none' }}>
          <img src={InactiveDashboard} alt="dashboard" />
          Dashboard
        </Link>

        <Link to="/bookings" 
        style={{ fontWeight: getStyle("/bookings") }}>
          <img src={InactiveBooking} alt="user" />
          Bookings</Link>

        <Link to="/users" 
        style={{ fontWeight: getStyle("/users")}}>
          <img src={InactiveUsers} alt="user" />
          Users</Link>
        

        <Link to="/products" 
        style={{ fontWeight: getStyle("/products") }}>
          <img src={InactiveProducts} alt="user" />
          Products
          
        </Link>

        <Link to="/services" 
        style={{ fontWeight: getStyle("/services") }}>
          <img src="" alt="user" />
          Services
          
        </Link>


        <Link to="/gps" 
        style={{ fontWeight: getStyle("/gps") }}>
          <img src={InactiveGps} alt="user" />
          GPS Tracking
          
        </Link>

        
      </div>

      <div style={{ marginTop: "auto", paddingBottom: "30px" }}>
        <hr style={{ border: "1px solid #e0e0e0", margin: "20px 0 10px 0" }} />
        <Link 
          to="/logout" 
          style={{fontWeight: "bold", textDecoration: "none" }}
        >
          Logout
        </Link>
      </div>

    </nav>
  );
};

export default Sidebar;

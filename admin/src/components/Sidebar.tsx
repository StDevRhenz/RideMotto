import { useLocation } from "react-router-dom";
import Logo from '@/assets/logo.svg';

import ActiveDashboard from '@/assets/SideBar/Activedashboard.svg';
import ActiveBooking from '@/assets/SideBar/Activebookings.svg';
import ActiveProducts from '@/assets/SideBar/Activeproducts.svg';
import ActiveGps from '@/assets/SideBar/Activegps.svg';
import ActiveUsers from '@/assets/SideBar/Activeusers.svg';
import ActiveService from '@/assets/SideBar/Activeservice.svg'

import InactiveDashboard from '@/assets/SideBar/Inactivedashboard.svg';
import InactiveBooking from '@/assets/SideBar/Inactivebookings.svg';
import InactiveProducts from '@/assets/SideBar/Inactiveproducts.svg';
import InactiveGps from '@/assets/SideBar/Inactivegps.svg';
import InactiveUsers from '@/assets/SideBar/Inactiveusers.svg';
import InactiveService from '@/assets/Sidebar/Inactiveservice.svg'

// import Logout from "@/assets/SideBar/logout.svg"

import useAppNavigate from "@/hooks/useAppNavigate";
import type { AppRoutes } from "@/types/navigationTypes";


const sidebarItems: { label: string; path: AppRoutes; activeIcon: string; inactiveIcon: string }[] = [
  { label: 'Dashboard', path: '/dashboard', activeIcon: ActiveDashboard, inactiveIcon: InactiveDashboard },
  { label: 'Appointments', path: '/appointments', activeIcon: ActiveBooking, inactiveIcon: InactiveBooking },
  { label: 'Users', path: '/users', activeIcon: ActiveUsers, inactiveIcon: InactiveUsers },
  { label: 'Products', path: '/products', activeIcon: ActiveProducts, inactiveIcon: InactiveProducts },
  {label: 'Services', path: '/services', activeIcon: ActiveService, inactiveIcon: InactiveService},
  { label: 'Rescue Monitoring', path: '/rescuemonitoring', activeIcon: ActiveGps, inactiveIcon: InactiveGps },
]

const Sidebar: React.FC = () => {
  const location = useLocation()
  const { goTo } = useAppNavigate()

  const isActive = (path: AppRoutes) => location.pathname === path

  // const handleLogout = () => {
  //   localStorage.clear()
  //   goTo('/login')
  // }

  return (
    <nav style={{
      width: 260,
      height: "100vh",
      padding: "20px 16px",
      backgroundColor: "#fff",
      boxShadow: "2px 0 10px rgba(0,0,0,0.1)",
      borderRight: "1px solid #e0e0e0",
      display: "flex",
      flexDirection: "column",
    }}>

      <div
        onClick={() => goTo('/dashboard')}
        style={{ display: "flex", alignItems: "center", marginBottom: 20, cursor: 'pointer' }}
      >
        <img src={Logo} alt="Logo" style={{ width: 50, height: 50 }} />
        <h1 style={{ margin: 0, color: "#2F398A" }}>RIDEMOTTO</h1>
      </div>

      <h3 style={{ color: "#828181", marginBottom: 5, fontSize: 12, fontWeight: 600 }}>Admin Dashboard</h3>
      <hr style={{ border: "1px solid #e0e0e0", marginBottom: 16 }} />

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {sidebarItems.map((item) => {
          const active = isActive(item.path)
          return (
            <div
              key={item.path}
              onClick={() => goTo(item.path)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                cursor: "pointer",
                padding: "10px 14px",
                borderRadius: 10,
                fontWeight: active ? "bold" : "normal",
                backgroundColor: active ? "#2F398A" : "transparent",
                color: active ? "#ffffff" : "#000000",
              }}
            >
              <img src={active ? item.activeIcon : item.inactiveIcon} alt={item.label} style={{ width: 20, height: 20 }} />
              {item.label}
            </div>
          )
        })}
      </div>

      {/* <div style={{ marginTop: "auto", paddingBottom: "30px" }}>
        <hr style={{ border: "1px solid #e0e0e0", margin: "20px 0 10px 0" }} />
        <span
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            cursor: "pointer",
            fontWeight: "bold",
            color: "#000000",
          }}
        >
          <img src={Logout} alt="Logout" style={{ width: 20, height: 20 }} />
          Logout
        </span>
      </div> */}

    </nav>
  )
}

export default Sidebar
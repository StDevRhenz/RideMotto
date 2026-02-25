import { BrowserRouter, Routes, Route } from "react-router-dom";

import LoginPage from "@/screens/LoginPage";
import Dashboard from "@/screens/ViewDashboard";

const MainNavigator: React.FC = () => {
  const isLogin = false; // example

  return (
    <BrowserRouter>
      <Routes>
        {!isLogin ? (
          <Route path="*" element={<LoginPage />} />
        ) : (
          <Route path="/dashboard" element={<Dashboard />} />
        )}
      </Routes>
    </BrowserRouter>
  );
};

export default MainNavigator;
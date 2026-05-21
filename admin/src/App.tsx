import MainNavigator from "./navigation/MainNavigator";
import { Toaster } from "react-hot-toast";

const App = () => {
  return (
    <>
      <MainNavigator />
      <Toaster
      position="bottom-right"
      containerStyle={{ zIndex: 9999999 }}
      toastOptions={{
        style: {
          fontFamily: "system-ui, sans-serif",
          fontWeight: 400,
          fontSize: "13px",
          borderRadius: "10px",
          padding: "10px 14px",
          color: "#0f172a",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          border: "1px solid #e2e8f0",
        },
        success: {
          iconTheme: {
            primary: "#2F398A",
            secondary: "#ffffff",
          },
        },
        error: {
          iconTheme: {
            primary: "#ef4444",
            secondary: "#ffffff",
          },
        },
      }}
/>
    </>
  );
};

export default App;
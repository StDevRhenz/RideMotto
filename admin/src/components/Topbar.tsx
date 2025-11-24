import React from "react";

const TopBar: React.FC = () => {
  const userName = "Elisha Cy";
  const userRole = "Administrator";
  const userInitial = "E";

  return (
      <header
        style={{
          width: "100%",
          height: 80,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0 20px",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          borderBottom: "1px solid rgba(255,255,255,0.2)"
        }}
      >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <h2 style={{ margin: 0 }}>Dashboard</h2>
        <span style={{ fontSize: 14, color: "#828181" }}>
          Manage your motorcycle service business
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
          <span>{userName}</span>
          <span style={{ fontSize: 12, color: "#828181" }}>{userRole}</span>
        </div>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            backgroundColor: "#000000",
            color: "#FFFFFF",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontSize: 12,
            fontWeight: "bold",
          }}
        >
          {userInitial}
        </div>
      </div>
    </header>
  );
};

export default TopBar;

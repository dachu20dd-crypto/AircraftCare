
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
} from "react-router-dom";

import AuditReports from "./pages/AuditReports";
import FlightReadiness from "./pages/FlightReadiness";
import InspectionApproval from "./pages/InspectionApproval";
import Dashboard from "./pages/Dashboard";
import DefectReporting from "./pages/DefectReporting";
import MaintenanceOrders from "./pages/MaintenanceOrders";
import ComponentTracking from "./pages/ComponentTracking";
import AircraftRegistry from "./pages/AircraftRegistry";
import Login from "./pages/Login";

import "./App.css";

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
}

const menuItems = [
  { name: "Dashboard", path: "/", icon: "▦" },
  { name: "Aircraft Registry", path: "/aircraft", icon: "✈" },
  { name: "Component Life Tracking", path: "/components", icon: "⚙" },
  { name: "Maintenance Work Orders", path: "/maintenance", icon: "🔧" },
  { name: "Defect & Incident Reporting", path: "/defects", icon: "⚠" },
  { name: "Inspection & Approval", path: "/inspections", icon: "✓" },
  { name: "Flight Readiness Dashboard", path: "/readiness", icon: "◉" },
  { name: "Audit & Reports", path: "/audit", icon: "▤" },
];

const rolePermissions: Record<string, string[]> = {
  ADMIN: [
    "/",
    "/aircraft",
    "/components",
    "/maintenance",
    "/defects",
    "/inspections",
    "/readiness",
    "/audit",
  ],

  ENGINEER: [
    "/",
    "/aircraft",
    "/components",
    "/maintenance",
    "/defects",
    "/readiness",
  ],

  INSPECTOR: [
    "/",
    "/aircraft",
    "/components",
    "/maintenance",
    "/defects",
    "/inspections",
    "/readiness",
  ],

  INSPECTION_OFFICER: [
    "/",
    "/aircraft",
    "/components",
    "/maintenance",
    "/defects",
    "/inspections",
    "/readiness",
  ],

  OPERATIONS: [
    "/",
    "/aircraft",
    "/readiness",
    "/audit",
  ],
};

interface SidebarProps {
  role: string;
  isOpen: boolean;
  onNavigate: () => void;
}

function Sidebar({ role, isOpen, onNavigate }: SidebarProps) {
  const normalizedRole = role.trim().toUpperCase();
  const allowedPaths = rolePermissions[normalizedRole] || [];

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-icon">✈</div>

        <div>
          <h2>AircraftCare</h2>
          <p>Maintenance System</p>
        </div>

        <button
          className="sidebar-close"
          onClick={onNavigate}
          aria-label="Close navigation menu"
        >
          ✕
        </button>
      </div>

      <p className="menu-label">MAIN MENU</p>

      <nav>
        {menuItems
          .filter((item) => allowedPaths.includes(item.path))
          .map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={onNavigate}
              className={({ isActive }) =>
                `menu-item ${isActive ? "active" : ""}`
              }
            >
              <span>{item.icon}</span>
              {item.name}
            </NavLink>
          ))}
      </nav>

      <div className="sidebar-footer">
        <span className="online-dot" />
        System Operational
      </div>
    </aside>
  );
}

function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem("aircraftcare_user");

      return savedUser
        ? (JSON.parse(savedUser) as User)
        : null;
    } catch {
      localStorage.removeItem("aircraftcare_user");
      return null;
    }
  });

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem(
      "aircraftcare_user",
      JSON.stringify(userData)
    );
  };

  const handleLogout = () => {
    localStorage.removeItem("aircraftcare_user");
    setUser(null);
    setMobileMenuOpen(false);
  };

  const normalizedRole = user?.role?.trim().toUpperCase() || "";

  const allowedPaths = user
    ? rolePermissions[normalizedRole] || []
    : [];

  return (
    <BrowserRouter>
      {!user ? (
        <Routes>
          <Route
            path="*"
            element={<Login onLogin={handleLogin} />}
          />
        </Routes>
      ) : (
        <div
          className={`app-layout ${
            mobileMenuOpen ? "mobile-menu-active" : ""
          }`}
        >
          <Sidebar
            role={user.role}
            isOpen={mobileMenuOpen}
            onNavigate={() => setMobileMenuOpen(false)}
          />

          {mobileMenuOpen && (
            <button
              className="sidebar-overlay"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
            />
          )}

          <main className="main-content">
            <header className="topbar">
              <div className="topbar-left">
                <button
                  className="mobile-menu-button"
                  onClick={() =>
                    setMobileMenuOpen(!mobileMenuOpen)
                  }
                  aria-label="Toggle navigation menu"
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? "✕" : "☰"}
                </button>

                <div>
                  <h2>AircraftCare</h2>
                  <p>Engineering & Operational Management</p>
                </div>
              </div>

              <div className="user-profile">
                <div className="avatar">
                  {user.username.substring(0, 2).toUpperCase()}
                </div>

                <div className="user-details">
                  <strong>{user.username}</strong>
                  <p>{normalizedRole.replaceAll("_", " ")}</p>
                </div>

                <button onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </header>

            <div className="page-content">
              <Routes>
                <Route
                  path="/"
                  element={
                    allowedPaths.includes("/")
                      ? <Dashboard />
                      : <Navigate to="/" replace />
                  }
                />

                <Route
                  path="/aircraft"
                  element={
                    allowedPaths.includes("/aircraft")
                      ? <AircraftRegistry />
                      : <Navigate to="/" replace />
                  }
                />

                <Route
                  path="/components"
                  element={
                    allowedPaths.includes("/components")
                      ? <ComponentTracking />
                      : <Navigate to="/" replace />
                  }
                />

                <Route
                  path="/maintenance"
                  element={
                    allowedPaths.includes("/maintenance")
                      ? <MaintenanceOrders />
                      : <Navigate to="/" replace />
                  }
                />

                <Route
                  path="/defects"
                  element={
                    allowedPaths.includes("/defects")
                      ? <DefectReporting />
                      : <Navigate to="/" replace />
                  }
                />

                <Route
                  path="/inspections"
                  element={
                    allowedPaths.includes("/inspections")
                      ? <InspectionApproval />
                      : <Navigate to="/" replace />
                  }
                />

                <Route
                  path="/readiness"
                  element={
                    allowedPaths.includes("/readiness")
                      ? <FlightReadiness />
                      : <Navigate to="/" replace />
                  }
                />

                <Route
                  path="/audit"
                  element={
                    allowedPaths.includes("/audit")
                      ? <AuditReports />
                      : <Navigate to="/" replace />
                  }
                />

                <Route
                  path="*"
                  element={<Navigate to="/" replace />}
                />
              </Routes>
            </div>
          </main>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;

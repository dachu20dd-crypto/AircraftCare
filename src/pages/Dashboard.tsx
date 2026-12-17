
import { useEffect, useState } from "react";

import {
  getAllAircraft,
  type Aircraft,
} from "../services/aircraftApi";

import {
  getAllComponents,
  type AircraftComponent,
} from "../services/componentApi";

import {
  getAllWorkOrders,
  type MaintenanceWorkOrder,
} from "../services/workOrderApi";

import { getAllDefects } from "../services/defectApi";

import type { DefectReport } from "../types";

import { getAircraftReadiness } from "../utils/aircraftReadiness";

function Dashboard() {
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [components, setComponents] = useState<AircraftComponent[]>([]);
  const [workOrders, setWorkOrders] = useState<MaintenanceWorkOrder[]>([]);
  const [defects, setDefects] = useState<DefectReport[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get logged-in user's role
  const storedUser = localStorage.getItem("aircraftcare_user");

  let currentRole = "ADMIN";

  try {
    currentRole = storedUser
      ? JSON.parse(storedUser).role
      : "ADMIN";
  } catch {
    currentRole = "ADMIN";
  }

  // Fetch actual data from Gateway APIs
  useEffect(() => {
    let active = true;

    const loadDashboardData = async () => {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        getAllAircraft(),
        getAllComponents(),
        getAllWorkOrders(),
        getAllDefects(),
      ]);

      if (!active) return;

      let failedRequests = 0;

      if (results[0].status === "fulfilled") {
        setAircraft(results[0].value);
      } else {
        failedRequests++;
      }

      if (results[1].status === "fulfilled") {
        setComponents(results[1].value);
      } else {
        failedRequests++;
      }

      if (results[2].status === "fulfilled") {
        setWorkOrders(results[2].value);
      } else {
        failedRequests++;
      }

      if (results[3].status === "fulfilled") {
        setDefects(results[3].value);
      } else {
        failedRequests++;
      }

      if (failedRequests > 0) {
        setError(
          `${failedRequests} data request(s) failed. Check that the Gateway and backend are running.`
        );
      }

      setLoading(false);
    };

    loadDashboardData();

    return () => {
      active = false;
    };
  }, []);

  // Normalize statuses
  const normalizeStatus = (status?: string) =>
    (status || "").trim().toUpperCase().replace(/[\s-]+/g, "_");

  // Shared aircraft readiness calculation
  const getReadiness = (aircraftId: string) =>
    getAircraftReadiness(
      aircraftId,
      workOrders,
      defects,
      components
    );

  // Aircraft statistics
  const readyAircraft = aircraft.filter(
    (a) => getReadiness(a.id) === "READY"
  ).length;

  const notReadyAircraft = aircraft.filter(
    (a) => getReadiness(a.id) === "NOT READY"
  ).length;

  const maintenanceAircraft = aircraft.filter(
    (a) => getReadiness(a.id) === "MAINTENANCE"
  ).length;

  const readinessPercentage =
    aircraft.length > 0
      ? Math.round((readyAircraft / aircraft.length) * 100)
      : 0;

  // Work order statistics
  const openOrders = workOrders.filter(
    (w) => normalizeStatus(w.status) !== "APPROVED"
  ).length;

  const inProgressOrders = workOrders.filter(
    (w) => normalizeStatus(w.status) === "IN_PROGRESS"
  ).length;

  const completedOrders = workOrders.filter(
    (w) => normalizeStatus(w.status) === "COMPLETED"
  ).length;

  const pendingInspections = workOrders.filter((w) =>
    [
      "COMPLETED",
      "PENDING_INSPECTION",
      "PENDING_APPROVAL",
      "SUBMITTED_FOR_INSPECTION",
    ].includes(normalizeStatus(w.status))
  ).length;

  const approvedOrders = workOrders.filter(
    (w) => normalizeStatus(w.status) === "APPROVED"
  ).length;

  const rejectedOrders = workOrders.filter((w) =>
    ["REJECTED", "REWORK"].includes(normalizeStatus(w.status))
  ).length;

  // Defect statistics
  const openDefects = defects.filter(
    (d) => normalizeStatus(d.status) === "OPEN"
  ).length;

  const criticalDefects = defects.filter(
    (d) =>
      normalizeStatus(d.severity) === "CRITICAL" &&
      normalizeStatus(d.status) === "OPEN"
  ).length;

  // Component status — same calculation as ComponentTracking.tsx
  const getComponentStatus = (component: AircraftComponent) => {
    const remaining = Math.max(
      Number(component.totalLifeHours || 0) -
        Number(component.usedLifeHours || 0),
      0
    );

    const threshold = Number(component.warningThreshold || 0);

    if (remaining <= 0) return "EXPIRED";
    if (remaining <= threshold) return "WARNING";

    return "ACTIVE";
  };

  // Count WARNING components only
  const componentWarnings = components.filter(
    (component) => getComponentStatus(component) === "WARNING"
  ).length;

  // Role-specific dashboard headings
  const dashboardInfo: Record<
    string,
    { label: string; title: string; description: string }
  > = {
    ADMIN: {
      label: "ADMINISTRATION CENTER",
      title: "Fleet Management Dashboard",
      description:
        "Monitor aircraft, maintenance activities, defects and overall fleet performance.",
    },

    ENGINEER: {
      label: "ENGINEERING WORKSPACE",
      title: "Maintenance Dashboard",
      description:
        "Monitor maintenance work orders, ongoing repairs, defects and component conditions.",
    },

    INSPECTION_OFFICER: {
      label: "INSPECTION CENTER",
      title: "Inspection Dashboard",
      description:
        "Monitor submitted maintenance work, pending inspections and approval activities.",
    },

    OPERATIONS: {
      label: "OPERATIONS CENTER",
      title: "Fleet Operations Dashboard",
      description:
        "Monitor fleet availability, aircraft readiness, safety alerts and operational performance.",
    },
  };

  const info = dashboardInfo[currentRole] || dashboardInfo.ADMIN;

  // Role-specific statistics
  const statCards = currentRole === "ENGINEER"
    ? [
        {
          title: "Total Work Orders",
          value: workOrders.length,
          description: "Maintenance tasks",
          color: "stat-blue",
          icon: "🔧",
        },
        {
          title: "In Progress",
          value: inProgressOrders,
          description: "Ongoing maintenance",
          color: "stat-orange",
          icon: "⚙",
        },
        {
          title: "Completed",
          value: completedOrders,
          description: "Completed tasks",
          color: "stat-green",
          icon: "✓",
        },
        {
          title: "Open Defects",
          value: openDefects,
          description: "Reported defects",
          color: "stat-red",
          icon: "⚠",
        },
      ]
    : currentRole === "INSPECTION_OFFICER"
    ? [
        {
          title: "Pending Inspections",
          value: pendingInspections,
          description: "Work awaiting inspection",
          color: "stat-orange",
          icon: "📋",
        },
        {
          title: "Approved Work",
          value: approvedOrders,
          description: "Approved maintenance",
          color: "stat-green",
          icon: "✓",
        },
        {
          title: "Rejected / Rework",
          value: rejectedOrders,
          description: "Work requiring correction",
          color: "stat-red",
          icon: "⚠",
        },
        {
          title: "Open Defects",
          value: openDefects,
          description: "Defects requiring verification",
          color: "stat-blue",
          icon: "🔧",
        },
      ]
    : [
        {
          title: "Total Aircraft",
          value: aircraft.length,
          description: "Registered fleet",
          color: "stat-blue",
          icon: "✈",
        },
        {
          title: "Ready Aircraft",
          value: readyAircraft,
          description: "Marked flight ready",
          color: "stat-green",
          icon: "✓",
        },
        {
          title: "Open Work Orders",
          value: openOrders,
          description: "Pending maintenance tasks",
          color: "stat-orange",
          icon: "⚙",
        },
        {
          title: "Critical Defects",
          value: criticalDefects,
          description: "Safety attention required",
          color: "stat-red",
          icon: "⚠",
        },
      ];

  return (
    <div className="dashboard premium-dashboard">

      {/* HERO SECTION */}

      <section className="flight-hero">
        <div className="flight-overlay">

          <span className="hero-label">
            AIRCRAFTCARE / {info.label}
          </span>

          <h1>{info.title}</h1>

          <p>{info.description}</p>

          <div className="hero-status">
            <span className="hero-status-icon">✈</span>
            {currentRole.replaceAll("_", " ")}
            <span className="live-indicator"></span>
          </div>

        </div>

        <div className="hero-aircraft-symbol">✈</div>
      </section>

      {/* PAGE HEADING */}

      <div className="dashboard-heading">
        <div>
          <span className="dashboard-section-label">
            {info.label}
          </span>

          <h2>Dashboard Overview</h2>

          <p>
            Live system information and operational summary
          </p>
        </div>

        <div className="system-label">
          <span className="system-active-dot"></span>
          SYSTEM ACTIVE
        </div>
      </div>

      {/* LOADING AND ERROR MESSAGES */}

      {loading && (
        <p>Loading dashboard information...</p>
      )}

      {error && (
        <p style={{ color: "#d97706", marginBottom: "16px" }}>
          {error}
        </p>
      )}

      {/* ROLE-SPECIFIC STATISTICS */}

      <div className="dashboard-stats">

        {statCards.map((card) => (
          <div
            className={`dashboard-stat-card ${card.color}`}
            key={card.title}
          >
            <div className="stat-card-top">
              <span>{card.title}</span>
              <div className="stat-icon">{card.icon}</div>
            </div>

            <h2>{loading ? "..." : card.value}</h2>

            <p>{card.description}</p>

            <div
              className={`stat-bottom-line ${
                card.color === "stat-blue"
                  ? "blue-line"
                  : card.color === "stat-green"
                  ? "green-line"
                  : card.color === "stat-orange"
                  ? "orange-line"
                  : "red-line"
              }`}
            ></div>
          </div>
        ))}

      </div>

      {/* DASHBOARD MAIN PANELS */}

      <div className="dashboard-bottom">

        {/* AIRCRAFT STATUS */}

        <div className="dashboard-panel fleet-status-panel">

          <div className="panel-heading">
            <div>
              <h3>Aircraft Status</h3>
              <p>Current fleet availability</p>
            </div>

            <span className="panel-icon">✈</span>
          </div>

          <div className="fleet-readiness">
            <div className="readiness-circle">
              <div>
                <strong>{readinessPercentage}%</strong>
                <span>Ready</span>
              </div>
            </div>

            <div className="readiness-description">
              <strong>Fleet Readiness</strong>
              <p>Aircraft currently marked as READY</p>
            </div>
          </div>

          <div className="overview-row">
            <span>
              <i className="status-circle green-circle"></i>
              Ready
            </span>

            <strong className="green-text">
              {readyAircraft}
            </strong>
          </div>

          <div className="overview-row">
            <span>
              <i className="status-circle red-circle"></i>
              Not Ready
            </span>

            <strong className="red-text">
              {notReadyAircraft}
            </strong>
          </div>

          <div className="overview-row">
            <span>
              <i className="status-circle orange-circle"></i>
              Under Maintenance
            </span>

            <strong className="orange-text">
              {maintenanceAircraft}
            </strong>
          </div>

        </div>

        {/* ROLE-SPECIFIC ALERTS */}

        <div className="dashboard-panel maintenance-alert-panel">

          <div className="panel-heading">
            <div>
              <h3>
                {currentRole === "INSPECTION_OFFICER"
                  ? "Inspection Alerts"
                  : "Maintenance Alerts"}
              </h3>

              <p>Items requiring attention</p>
            </div>

            <span className="panel-icon warning-icon">⚠</span>
          </div>

          {currentRole === "INSPECTION_OFFICER" ? (
            <>
              <div className="dashboard-alert-card alert-warning">
                <div className="alert-symbol">📋</div>
                <div className="alert-content">
                  <strong>Pending Inspections</strong>
                  <p>Work awaiting inspection</p>
                </div>
                <span className="alert-count">{pendingInspections}</span>
              </div>

              <div className="dashboard-alert-card alert-info">
                <div className="alert-symbol">✓</div>
                <div className="alert-content">
                  <strong>Approved Work</strong>
                  <p>Successfully approved work orders</p>
                </div>
                <span className="alert-count">{approvedOrders}</span>
              </div>

              <div className="dashboard-alert-card alert-critical">
                <div className="alert-symbol">!</div>
                <div className="alert-content">
                  <strong>Rejected / Rework</strong>
                  <p>Work requiring correction</p>
                </div>
                <span className="alert-count">{rejectedOrders}</span>
              </div>
            </>
          ) : currentRole === "ENGINEER" ? (
            <>
              <div className="dashboard-alert-card alert-info">
                <div className="alert-symbol">⚙</div>
                <div className="alert-content">
                  <strong>In Progress</strong>
                  <p>Ongoing maintenance tasks</p>
                </div>
                <span className="alert-count">{inProgressOrders}</span>
              </div>

              <div className="dashboard-alert-card alert-warning">
                <div className="alert-symbol">🔧</div>
                <div className="alert-content">
                  <strong>Component Warnings</strong>
                  <p>Components near life threshold</p>
                </div>
                <span className="alert-count">{componentWarnings}</span>
              </div>

              <div className="dashboard-alert-card alert-critical">
                <div className="alert-symbol">!</div>
                <div className="alert-content">
                  <strong>Open Defects</strong>
                  <p>Defects requiring corrective action</p>
                </div>
                <span className="alert-count">{openDefects}</span>
              </div>
            </>
          ) : (
            <>
              <div className="dashboard-alert-card alert-critical">
                <div className="alert-symbol">!</div>
                <div className="alert-content">
                  <strong>Critical Defects</strong>
                  <p>Open critical safety reports</p>
                </div>
                <span className="alert-count">{criticalDefects}</span>
              </div>

              <div className="dashboard-alert-card alert-warning">
                <div className="alert-symbol">⚙</div>
                <div className="alert-content">
                  <strong>Component Warnings</strong>
                  <p>Components near life threshold</p>
                </div>
                <span className="alert-count">{componentWarnings}</span>
              </div>

              <div className="dashboard-alert-card alert-info">
                <div className="alert-symbol">📋</div>
                <div className="alert-content">
                  <strong>Open Work Orders</strong>
                  <p>Maintenance tasks awaiting approval</p>
                </div>
                <span className="alert-count">{openOrders}</span>
              </div>

              <div className="dashboard-alert-card alert-defect">
                <div className="alert-symbol">🔧</div>
                <div className="alert-content">
                  <strong>Open Defects</strong>
                  <p>Reported defects not yet resolved</p>
                </div>
                <span className="alert-count">{openDefects}</span>
              </div>
            </>
          )}

        </div>

      </div>

      {/* REGISTERED FLEET TABLE */}

      <div className="dashboard-panel fleet-table-panel">

        <div className="panel-heading">
          <div>
            <h3>Registered Fleet</h3>
            <p>Aircraft registration and current status</p>
          </div>

          <span className="fleet-total-badge">
            {aircraft.length} Aircraft
          </span>
        </div>

        <div className="table-wrapper">

          <table className="dashboard-fleet-table">

            <thead>
              <tr>
                <th>Registration</th>
                <th>Aircraft Model</th>
                <th>Manufacturer</th>
                <th>Flight Hours</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {aircraft.map((a) => {
                const readiness = getReadiness(a.id);

                return (
                  <tr key={a.id}>
                    <td>
                      <strong className="fleet-registration">
                        ✈ {a.registrationNumber}
                      </strong>
                    </td>

                    <td>{a.model}</td>
                    <td>{a.manufacturer}</td>

                    <td>
                      <strong>{a.totalFlightHours} hrs</strong>
                    </td>

                    <td>
                      <span
                        className={`fleet-status-badge ${
                          readiness === "READY"
                            ? "fleet-ready"
                            : readiness === "NOT READY"
                            ? "fleet-not-ready"
                            : "fleet-maintenance"
                        }`}
                      >
                        {readiness}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {!loading && aircraft.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty-message">
                    ✈ No aircraft registered yet.
                    Add aircraft through Aircraft Registry.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* SYSTEM FOOTER */}

      <div className="dashboard-footer">
        <span>✈ AircraftCare Fleet Management System</span>
        <span>Engineering & Operational Safety</span>
      </div>

    </div>
  );
}

export default Dashboard;

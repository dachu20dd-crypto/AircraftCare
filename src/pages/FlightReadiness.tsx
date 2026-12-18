
import { useEffect, useState } from "react";
import axios from "axios";
import type { Aircraft } from "../types";

type ReadinessStatus = "READY" | "MAINTENANCE" | "NOT READY";

interface WorkOrder {
  id: string;
  aircraftId: string;
  status: string;
  dueDate?: string;
}

interface Defect {
  id: string;
  aircraftId: string;
  status: string;
  severity: string;
}

interface ComponentRecord {
  id: string;
  aircraftId: string;
  totalLifeHours: number;
  usedLifeHours: number;
  warningThreshold: number;
}

const normalizeStatus = (status: string = "") =>
  status.trim().toUpperCase().replace(/[\s-]+/g, "_");

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDateOnly = (date?: string) =>
  date ? date.slice(0, 10) : "";

const isCompletedStatus = (status: string) =>
  ["COMPLETED", "PENDING_INSPECTION", "PENDING_APPROVAL",
    "SUBMITTED_FOR_INSPECTION"].includes(normalizeStatus(status));

const isMaintenanceActive = (status: string) =>
  [
    "OPEN",
    "IN_PROGRESS",
    "COMPLETED",
    "PENDING_INSPECTION",
    "PENDING_APPROVAL",
    "SUBMITTED_FOR_INSPECTION",
    "REJECTED",
    "REWORK",
  ].includes(normalizeStatus(status));

export default function FlightReadiness() {
  const [aircraftList, setAircraftList] = useState<Aircraft[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [defects, setDefects] = useState<Defect[]>([]);
  const [components, setComponents] = useState<ComponentRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get logged-in user role
  const storedUser = localStorage.getItem("aircraftcare_user");

  let currentRole = "";

  try {
    currentRole = storedUser
      ? JSON.parse(storedUser).role || ""
      : "";
  } catch {
    currentRole = "";
  }

  const roleNames: Record<string, string> = {
    ADMIN: "Administrator",
    ENGINEER: "Maintenance Engineer",
    INSPECTION_OFFICER: "Inspection Officer",
    OPERATIONS: "Operations",
  };

  useEffect(() => {
    const fetchReadinessData = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          aircraftResponse,
          workOrderResponse,
          defectResponse,
          componentResponse,
        ] = await Promise.all([
          axios.get<Aircraft[]>("https://aircraftcare-gateway.onrender.com/api/aircraft"),
          axios.get<WorkOrder[]>("https://aircraftcare-gateway.onrender.com/api/work-orders"),
          axios.get<Defect[]>("https://aircraftcare-gateway.onrender.com/api/defects"),
          axios.get<ComponentRecord[]>("https://aircraftcare-gateway.onrender.com/api/components"),
        ]);

        setAircraftList(aircraftResponse.data);
        setWorkOrders(workOrderResponse.data);
        setDefects(defectResponse.data);
        setComponents(componentResponse.data);
      } catch (err) {
        console.error("Failed to fetch readiness data:", err);
        setError(
          "Unable to load flight readiness data. Check the backend services."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReadinessData();
  }, []);

  const today = getLocalDate();

  // Automatically calculate aircraft readiness
  const getAircraftReadiness = (
    aircraft: Aircraft
  ): ReadinessStatus => {
    const aircraftDefects = defects.filter(
      (defect) =>
        defect.aircraftId === aircraft.id &&
        normalizeStatus(defect.status) === "OPEN"
    );

    const aircraftOrders = workOrders.filter(
      (order) => order.aircraftId === aircraft.id
    );

    const aircraftComponents = components.filter(
      (component) => component.aircraftId === aircraft.id
    );

    // An open CRITICAL defect blocks flight readiness
    const criticalDefect = aircraftDefects.some(
      (defect) => normalizeStatus(defect.severity) === "CRITICAL"
    );

    // Mandatory maintenance that has passed its due date
    const overdueMaintenance = aircraftOrders.some((order) => {
      const status = normalizeStatus(order.status);

      return (
        !["APPROVED", "COMPLETED", "PENDING_INSPECTION",
          "PENDING_APPROVAL", "SUBMITTED_FOR_INSPECTION"].includes(status) &&
        order.dueDate &&
        getDateOnly(order.dueDate) < today
      );
    });

    // A component with no remaining service life blocks readiness
    const expiredComponent = aircraftComponents.some(
      (component) =>
        component.totalLifeHours - component.usedLifeHours <= 0
    );

    // Safety restrictions take priority
    if (
      criticalDefect ||
      overdueMaintenance ||
      expiredComponent
    ) {
      return "NOT READY";
    }

    // Maintenance remains active until the Inspector approves it
    const activeMaintenance = aircraftOrders.some(
      (order) => isMaintenanceActive(order.status)
    );

    if (activeMaintenance) {
      return "MAINTENANCE";
    }

    return "READY";
  };

  const readyCount = aircraftList.filter(
    (aircraft) => getAircraftReadiness(aircraft) === "READY"
  ).length;

  const maintenanceCount = aircraftList.filter(
    (aircraft) => getAircraftReadiness(aircraft) === "MAINTENANCE"
  ).length;

  const notReadyCount = aircraftList.filter(
    (aircraft) => getAircraftReadiness(aircraft) === "NOT READY"
  ).length;

  const getAircraftDefectCount = (aircraftId: string) =>
    defects.filter(
      (defect) =>
        defect.aircraftId === aircraftId &&
        normalizeStatus(defect.status) === "OPEN"
    ).length;

  const getAircraftComponentStatus = (aircraftId: string) => {
    const aircraftComponents = components.filter(
      (component) => component.aircraftId === aircraftId
    );

    if (
      aircraftComponents.some(
        (component) =>
          component.totalLifeHours - component.usedLifeHours <= 0
      )
    ) {
      return "EXPIRED";
    }

    if (
      aircraftComponents.some(
        (component) =>
          component.totalLifeHours - component.usedLifeHours <=
          component.warningThreshold
      )
    ) {
      return "WARNING";
    }

    return "NORMAL";
  };

  const getAircraftMaintenanceStatus = (aircraftId: string) => {
    const aircraftOrders = workOrders.filter(
      (order) =>
        order.aircraftId === aircraftId &&
        normalizeStatus(order.status) !== "APPROVED"
    );

    if (
      aircraftOrders.some((order) => {
        const status = normalizeStatus(order.status);

        return (
          !isCompletedStatus(status) &&
          status !== "APPROVED" &&
          order.dueDate &&
          getDateOnly(order.dueDate) < today
        );
      })
    ) {
      return "OVERDUE";
    }

    if (
      aircraftOrders.some(
        (order) => normalizeStatus(order.status) === "IN_PROGRESS"
      )
    ) {
      return "IN PROGRESS";
    }

    if (
      aircraftOrders.some((order) =>
        ["COMPLETED", "PENDING_INSPECTION", "PENDING_APPROVAL",
          "SUBMITTED_FOR_INSPECTION"].includes(
          normalizeStatus(order.status)
        )
      )
    ) {
      return "PENDING INSPECTION";
    }

    if (
      aircraftOrders.some((order) =>
        ["REJECTED", "REWORK"].includes(normalizeStatus(order.status))
      )
    ) {
      return "REWORK";
    }

    if (
      aircraftOrders.some(
        (order) => normalizeStatus(order.status) === "OPEN"
      )
    ) {
      return "PENDING";
    }

    return "CLEAR";
  };

  if (loading) {
    return (
      <div className="readiness-page">
        <h2>Loading Flight Readiness Data...</h2>
        <p>Connecting to AircraftCare backend services.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="readiness-page">
        <h2>Flight Readiness Dashboard</h2>
        <p style={{ color: "red" }}>{error}</p>
      </div>
    );
  }

  return (
    <div className="readiness-page">
      <div className="readiness-header">
        <div>
          <p className="readiness-eyebrow">
            AIRCRAFTCARE / OPERATIONS CONTROL
          </p>

          <h1>Flight Readiness Dashboard</h1>

          <p>
            Monitor fleet condition, maintenance status, and aircraft
            operational readiness.
          </p>

          <p>
            Logged in as:{" "}
            <strong>
              {roleNames[currentRole] || "User"}
            </strong>
            {" "} | Automatic readiness monitoring
          </p>
        </div>

        <div className="readiness-header-badge">
          ✈ Fleet Status Overview
        </div>
      </div>

      <div className="readiness-stats">
        <div className="readiness-stat-card">
          <span>Total Aircraft</span>
          <h2>{aircraftList.length}</h2>
          <p>Registered fleet</p>
        </div>

        <div className="readiness-stat-card ready-card">
          <span>Flight Ready</span>
          <h2>{readyCount}</h2>
          <p>Available for operations</p>
        </div>

        <div className="readiness-stat-card maintenance-card">
          <span>In Maintenance</span>
          <h2>{maintenanceCount}</h2>
          <p>Under maintenance activity</p>
        </div>

        <div className="readiness-stat-card notready-card">
          <span>Not Ready</span>
          <h2>{notReadyCount}</h2>
          <p>Safety restrictions identified</p>
        </div>
      </div>

      <div className="readiness-section">
        <div className="readiness-section-heading">
          <div>
            <h2>Fleet Readiness Overview</h2>
            <p>
              Aircraft readiness calculated from maintenance,
              defects, and component life records.
            </p>
          </div>

          <span className="readiness-live-label">
            ● SYSTEM STATUS
          </span>
        </div>

        <div className="readiness-table-wrapper">
          <table className="readiness-table">
            <thead>
              <tr>
                <th>Aircraft</th>
                <th>Model</th>
                <th>Flight Hours</th>
                <th>Open Defects</th>
                <th>Maintenance</th>
                <th>Component Condition</th>
                <th>Flight Readiness</th>
              </tr>
            </thead>

            <tbody>
              {aircraftList.map((aircraft) => {
                const readiness = getAircraftReadiness(aircraft);

                const defectCount =
                  getAircraftDefectCount(aircraft.id);

                const maintenanceStatus =
                  getAircraftMaintenanceStatus(aircraft.id);

                const componentStatus =
                  getAircraftComponentStatus(aircraft.id);

                return (
                  <tr key={aircraft.id}>
                    <td>
                      <strong>{aircraft.registrationNumber}</strong>
                      <small>{aircraft.serialNumber}</small>
                    </td>

                    <td>{aircraft.model}</td>

                    <td>
                      {aircraft.totalFlightHours.toLocaleString()} hrs
                    </td>

                    <td>
                      <span
                        className={`readiness-defect-count ${
                          defectCount > 0 ? "has-defects" : ""
                        }`}
                      >
                        {defectCount}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`readiness-status ${maintenanceStatus
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {maintenanceStatus}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`readiness-status ${componentStatus.toLowerCase()}`}
                      >
                        {componentStatus}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`readiness-status ${
                          readiness === "READY"
                            ? "ready"
                            : readiness === "MAINTENANCE"
                            ? "maintenance"
                            : "not-ready"
                        }`}
                      >
                        {readiness}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {aircraftList.length === 0 && (
                <tr>
                  <td colSpan={7} className="readiness-empty">
                    No aircraft registered yet. Add aircraft in the
                    Aircraft Registry module.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="readiness-legend">
        <h3>Readiness Classification</h3>

        <div>
          <span className="readiness-status ready">READY</span>
          <p>
            No critical defect, overdue maintenance, or expired component.
          </p>
        </div>

        <div>
          <span className="readiness-status maintenance">
            MAINTENANCE
          </span>
          <p>
            An active work order exists and is awaiting completion or
            inspection approval.
          </p>
        </div>

        <div>
          <span className="readiness-status not-ready">
            NOT READY
          </span>
          <p>
            Critical defect, overdue maintenance, or expired component detected.
          </p>
        </div>
      </div>
    </div>
  );
}

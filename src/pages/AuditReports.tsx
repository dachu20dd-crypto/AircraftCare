
import "./AuditReports.css";
import { useEffect, useState } from "react";
import axios from "axios";
import type { Aircraft } from "../types";
import { getAircraftReadiness } from "../utils/aircraftReadiness";

interface WorkOrder {
  id: string;
  aircraftId: string;
  title: string;
  assignedEngineer: string;
  dueDate?: string;
  status: string;
}

interface Defect {
  id: string;
  aircraftId: string;
  title: string;
  severity: string;
  reportedBy: string;
  reportedDate: string;
  status: string;
}

interface ComponentRecord {
  id: string;
  aircraftId: string;
  totalLifeHours: number;
  usedLifeHours: number;
  warningThreshold: number;
}

export default function AuditReports() {
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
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

  const canAccessReports =
    currentRole === "ADMIN" || currentRole === "OPERATIONS";

  const canExport = canAccessReports;

  // Normalize statuses
  const normalizeStatus = (status?: string) =>
    (status || "").trim().toUpperCase().replace(/[\s-]+/g, "_");

  // Fetch report data
  useEffect(() => {
    if (!canAccessReports) {
      setLoading(false);
      return;
    }

    let active = true;

    const fetchReportData = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          aircraftResponse,
          workOrderResponse,
          defectResponse,
          componentResponse,
        ] = await Promise.all([
          axios.get<Aircraft[]>(
            "https://aircraftcare-gateway.onrender.com/api/aircraft"
          ),
          axios.get<WorkOrder[]>(
            "https://aircraftcare-gateway.onrender.com/api/work-orders"
          ),
          axios.get<Defect[]>(
            "https://aircraftcare-gateway.onrender.com/api/defects"
          ),
          axios.get<ComponentRecord[]>(
            "https://aircraftcare-gateway.onrender.com/api/components"
          ),
        ]);

        if (!active) return;

        setAircraft(aircraftResponse.data);
        setWorkOrders(workOrderResponse.data);
        setDefects(defectResponse.data);
        setComponents(componentResponse.data);
      } catch (err) {
        console.error("Audit report data loading failed:", err);

        if (active) {
          setError(
            "Unable to load report data. Please check the backend services."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchReportData();

    return () => {
      active = false;
    };
  }, [canAccessReports]);

  if (!canAccessReports) {
    return (
      <div className="audit-page">
        <h2>Access Restricted</h2>
        <p>
          You do not have permission to access Audit & Reports.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="audit-page">
        <h2>Loading Audit & Reports...</h2>
        <p>Fetching live records from AircraftCare database.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="audit-page">
        <h2>Audit & Reports</h2>
        <p style={{ color: "red" }}>{error}</p>
      </div>
    );
  }

  // Local date
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const today = `${year}-${month}-${day}`;

  // Shared aircraft readiness calculation
  const getReadiness = (aircraftId: string) =>
    getAircraftReadiness(
      aircraftId,
      workOrders,
      defects,
      components
    );

  // Fleet readiness counts
  const readyAircraft = aircraft.filter(
    (item) => getReadiness(item.id) === "READY"
  );

  const notReadyAircraft = aircraft.filter(
    (item) => getReadiness(item.id) === "NOT READY"
  );

  const maintenanceAircraft = aircraft.filter(
    (item) => getReadiness(item.id) === "MAINTENANCE"
  );

  // Work order statistics
  const completedOrders = workOrders.filter(
    (order) =>
      normalizeStatus(order.status) === "COMPLETED" ||
      normalizeStatus(order.status) === "APPROVED"
  );

  const pendingOrders = workOrders.filter((order) =>
    [
      "OPEN",
      "IN_PROGRESS",
      "PENDING_INSPECTION",
      "PENDING_APPROVAL",
      "SUBMITTED_FOR_INSPECTION",
      "REJECTED",
      "REWORK",
    ].includes(normalizeStatus(order.status))
  );

  const overdueOrders = workOrders.filter((order) => {
    const status = normalizeStatus(order.status);
    const excludedStatuses = [
      "APPROVED",
      "COMPLETED",
      "PENDING_INSPECTION",
      "PENDING_APPROVAL",
      "SUBMITTED_FOR_INSPECTION",
    ];

    return (
      !excludedStatuses.includes(status) &&
      !!order.dueDate &&
      order.dueDate.slice(0, 10) < today
    );
  });

  // Defect statistics
  const openDefects = defects.filter(
    (defect) => normalizeStatus(defect.status) === "OPEN"
  );

  const criticalDefects = openDefects.filter(
    (defect) =>
      normalizeStatus(defect.severity) === "CRITICAL"
  );

  // Component status — same calculation as ComponentTracking.tsx
  const getComponentStatus = (component: ComponentRecord) => {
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

  // Component statistics
  const warningComponents = components.filter(
    (component) => getComponentStatus(component) === "WARNING"
  );

  const expiredComponents = components.filter(
    (component) => getComponentStatus(component) === "EXPIRED"
  );

  // Export fleet report as CSV
  const exportReport = () => {
    if (!canExport) return;

    const rows = [
      ["AircraftCare Fleet Report"],
      ["Generated Date", today],
      [],
      ["Fleet Summary"],
      ["Total Aircraft", aircraft.length],
      ["Ready Aircraft", readyAircraft.length],
      ["Not Ready Aircraft", notReadyAircraft.length],
      ["Under Maintenance", maintenanceAircraft.length],
      [],
      ["Maintenance Summary"],
      ["Total Work Orders", workOrders.length],
      ["Completed / Approved", completedOrders.length],
      ["Pending Work Orders", pendingOrders.length],
      ["Overdue Work Orders", overdueOrders.length],
      [],
      ["Defect Summary"],
      ["Total Defects", defects.length],
      ["Open Defects", openDefects.length],
      ["Critical Open Defects", criticalDefects.length],
      [],
      ["Component Summary"],
      ["Total Components", components.length],
      ["Warning Components", warningComponents.length],
      ["Expired Components", expiredComponents.length],
      [],
      [
        "Aircraft Registration",
        "Model",
        "Serial Number",
        "Flight Hours",
        "Readiness Status",
      ],
      ...aircraft.map((item) => [
        item.registrationNumber,
        item.model,
        item.serialNumber,
        item.totalFlightHours,
        getReadiness(item.id),
      ]),
      [],
      [
        "Work Order",
        "Aircraft ID",
        "Assigned Engineer",
        "Due Date",
        "Status",
      ],
      ...workOrders.map((order) => [
        order.title,
        order.aircraftId,
        order.assignedEngineer,
        order.dueDate,
        order.status,
      ]),
      [],
      [
        "Defect",
        "Aircraft ID",
        "Severity",
        "Reported By",
        "Reported Date",
        "Status",
      ],
      ...defects.map((defect) => [
        defect.title,
        defect.aircraftId,
        defect.severity,
        defect.reportedBy,
        defect.reportedDate,
        defect.status,
      ]),
    ];

    const csvContent = rows
      .map((row) =>
        row
          .map((value) => {
            const text = String(value ?? "");
            return `"${text.replace(/"/g, '""')}"`;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `AircraftCare_Report_${today}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="audit-page">

      {/* HEADER */}

      <div className="audit-header">
        <div>
          <p className="audit-eyebrow">
            AIRCRAFTCARE / SYSTEM INTELLIGENCE
          </p>

          <h1>Audit & Reports</h1>

          <p>
            Fleet performance, maintenance compliance, safety
            incidents, and component condition reporting.
          </p>
        </div>

        {canExport && (
          <button
            className="audit-export-btn"
            onClick={exportReport}
          >
            ↓ Export Report (CSV)
          </button>
        )}
      </div>

      {/* REPORT INFORMATION */}

      <div className="audit-report-info">
        <div>
          <span>Report Type</span>
          <strong>Fleet Operations Summary</strong>
        </div>

        <div>
          <span>Report Generated</span>
          <strong>{today}</strong>
        </div>

        <div>
          <span>Data Source</span>
          <strong>AircraftCare Management System</strong>
        </div>
      </div>

      {/* FLEET PERFORMANCE */}

      <section className="audit-section">
        <div className="audit-section-heading">
          <h2>Fleet Performance</h2>
          <p>Aircraft availability and operational status</p>
        </div>

        <div className="audit-stats-grid">

          <div className="audit-stat-card">
            <span>Total Fleet</span>
            <h2>{aircraft.length}</h2>
            <small>Registered aircraft</small>
          </div>

          <div className="audit-stat-card">
            <span>Ready Aircraft</span>
            <h2 className="audit-green">
              {readyAircraft.length}
            </h2>
            <small>Available for operations</small>
          </div>

          <div className="audit-stat-card">
            <span>Not Ready</span>
            <h2 className="audit-red">
              {notReadyAircraft.length}
            </h2>
            <small>Safety restrictions detected</small>
          </div>

          <div className="audit-stat-card">
            <span>Under Maintenance</span>
            <h2 className="audit-orange">
              {maintenanceAircraft.length}
            </h2>
            <small>Awaiting maintenance or inspection</small>
          </div>

          <div className="audit-stat-card">
            <span>Fleet Flight Hours</span>
            <h2>
              {aircraft
                .reduce(
                  (total, item) =>
                    total + Number(item.totalFlightHours || 0),
                  0
                )
                .toLocaleString()}
            </h2>
            <small>Total recorded flight hours</small>
          </div>

        </div>
      </section>

      {/* MAINTENANCE COMPLIANCE */}

      <section className="audit-section">
        <div className="audit-section-heading">
          <h2>Maintenance Compliance</h2>
          <p>Work order completion and scheduling overview</p>
        </div>

        <div className="audit-stats-grid">

          <div className="audit-stat-card">
            <span>Total Work Orders</span>
            <h2>{workOrders.length}</h2>
          </div>

          <div className="audit-stat-card">
            <span>Completed / Approved</span>
            <h2 className="audit-green">
              {completedOrders.length}
            </h2>
          </div>

          <div className="audit-stat-card">
            <span>Pending</span>
            <h2 className="audit-orange">
              {pendingOrders.length}
            </h2>
          </div>

          <div className="audit-stat-card">
            <span>Overdue</span>
            <h2 className="audit-red">
              {overdueOrders.length}
            </h2>
          </div>

        </div>
      </section>

      {/* DEFECT SUMMARY */}

      <section className="audit-section">
        <div className="audit-section-heading">
          <h2>Defect & Incident Summary</h2>
          <p>
            Reported aircraft defects and outstanding safety concerns
          </p>
        </div>

        <div className="audit-stats-grid audit-three-grid">

          <div className="audit-stat-card">
            <span>Total Defects</span>
            <h2>{defects.length}</h2>
          </div>

          <div className="audit-stat-card">
            <span>Open Defects</span>
            <h2 className="audit-orange">
              {openDefects.length}
            </h2>
          </div>

          <div className="audit-stat-card">
            <span>Critical Open Defects</span>
            <h2 className="audit-red">
              {criticalDefects.length}
            </h2>
          </div>

        </div>
      </section>

      {/* COMPONENT LIFE REPORT */}

      <section className="audit-section">
        <div className="audit-section-heading">
          <h2>Component Life Report</h2>
          <p>Remaining life condition and replacement monitoring</p>
        </div>

        <div className="audit-stats-grid audit-three-grid">

          <div className="audit-stat-card">
            <span>Total Components</span>
            <h2>{components.length}</h2>
          </div>

          <div className="audit-stat-card">
            <span>Components in Warning</span>
            <h2 className="audit-orange">
              {warningComponents.length}
            </h2>
          </div>

          <div className="audit-stat-card">
            <span>Expired Components</span>
            <h2 className="audit-red">
              {expiredComponents.length}
            </h2>
          </div>

        </div>
      </section>

      {/* AIRCRAFT FLEET REPORT */}

      <section className="audit-section">
        <div className="audit-section-heading">
          <h2>Aircraft Fleet Report</h2>
          <p>Registered aircraft and recorded operating hours</p>
        </div>

        <div className="audit-table-wrapper">
          <table className="audit-table">

            <thead>
              <tr>
                <th>Registration</th>
                <th>Model</th>
                <th>Manufacturer</th>
                <th>Serial Number</th>
                <th>Flight Hours</th>
                <th>Readiness</th>
              </tr>
            </thead>

            <tbody>
              {aircraft.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.registrationNumber}</strong>
                  </td>

                  <td>{item.model}</td>
                  <td>{item.manufacturer}</td>
                  <td>{item.serialNumber}</td>

                  <td>
                    {Number(item.totalFlightHours || 0).toLocaleString()}
                  </td>

                  <td>
                    <span
                      className={`audit-status ${getReadiness(item.id)
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {getReadiness(item.id)}
                    </span>
                  </td>
                </tr>
              ))}

              {aircraft.length === 0 && (
                <tr>
                  <td colSpan={6} className="audit-empty">
                    No aircraft records available.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </section>

      {/* MAINTENANCE WORK ORDER REPORT */}

      <section className="audit-section">
        <div className="audit-section-heading">
          <h2>Maintenance Work Order Report</h2>
          <p>
            Maintenance schedules, assignments, and completion status
          </p>
        </div>

        <div className="audit-table-wrapper">
          <table className="audit-table">

            <thead>
              <tr>
                <th>Work Order</th>
                <th>Aircraft ID</th>
                <th>Engineer</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {workOrders.map((order) => (
                <tr key={order.id}>
                  <td>{order.title}</td>
                  <td>{order.aircraftId}</td>
                  <td>{order.assignedEngineer}</td>
                  <td>{order.dueDate || "—"}</td>

                  <td>
                    <span
                      className={`audit-status ${normalizeStatus(order.status)
                        .toLowerCase()
                        .replace(/_/g, "-")}`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}

              {workOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="audit-empty">
                    No work order records available.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </section>

      {/* FOOTER */}

      <div className="audit-footer">
        AircraftCare Fleet Operations Report | Generated from
        currently recorded system data.
      </div>

    </div>
  );
}

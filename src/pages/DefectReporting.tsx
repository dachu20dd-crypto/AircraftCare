
import "./DefectReporting.css";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import axios from "axios";
import type { Aircraft, DefectReport, DefectSeverity } from "../types";

import {
  getAllDefects,
  addDefect,
  updateDefect,
  deleteDefect,
} from "../services/defectApi";

const AIRCRAFT_URL = "https://aircraftcare-gateway.onrender.com/api/aircraft";

const DefectReporting = () => {
  const [aircraftList, setAircraftList] = useState<Aircraft[]>([]);
  const [defectList, setDefectList] = useState<DefectReport[]>([]);
  const [loading, setLoading] = useState(true);

  const [aircraftId, setAircraftId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<DefectSeverity>("MEDIUM");
  const [reportedBy, setReportedBy] = useState("");
  const [search, setSearch] = useState("");

  // Logged-in user and role permissions
  const storedUser = localStorage.getItem("aircraftcare_user");

  let currentRole = "";

  try {
    currentRole = storedUser
      ? JSON.parse(storedUser).role || ""
      : "";
  } catch {
    currentRole = "";
  }

  const isAdmin = currentRole === "ADMIN";
  const isEngineer = currentRole === "ENGINEER";
  const isInspector = currentRole === "INSPECTION_OFFICER";

  const canCreateDefect = isAdmin || isEngineer;
  const canUpdateStatus = isAdmin || isEngineer || isInspector;
  const canDeleteDefect = isAdmin;

  // Load aircraft and defect records
  const loadData = async () => {
    try {
      const [aircraftResponse, defects] = await Promise.all([
        axios.get<Aircraft[]>(AIRCRAFT_URL),
        getAllDefects(),
      ]);

      setAircraftList(aircraftResponse.data);
      setDefectList(defects);
    } catch (error) {
      console.error("Failed to load defect data:", error);
      alert(
        "Failed to load data. Check whether Gateway and Spring Boot are running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Submit defect report
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!canCreateDefect) {
      alert("You do not have permission to report defects.");
      return;
    }

    if (
      !aircraftId ||
      !title.trim() ||
      !description.trim() ||
      !reportedBy.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    const defect: DefectReport = {
      id: "",
      aircraftId,
      title: title.trim(),
      description: description.trim(),
      severity,
      reportedBy: reportedBy.trim(),
      reportedDate: new Date().toISOString().split("T")[0],
      status: "OPEN",
    };

    try {
      const savedDefect = await addDefect(defect);

      setDefectList((previous) => [...previous, savedDefect]);

      setAircraftId("");
      setTitle("");
      setDescription("");
      setSeverity("MEDIUM");
      setReportedBy("");

      alert("Defect report submitted successfully!");
    } catch (error) {
      console.error("Defect creation failed:", error);
      alert("Failed to submit defect report.");
    }
  };

  // Update defect status
  const handleStatusChange = async (
    defect: DefectReport,
    newStatus: "OPEN" | "RESOLVED"
  ) => {
    if (!canUpdateStatus) {
      alert("You do not have permission to update defect status.");
      return;
    }

    try {
      const updatedDefect = {
        ...defect,
        status: newStatus,
      };

      const response = await updateDefect(defect.id, updatedDefect);

      setDefectList((previous) =>
        previous.map((item) =>
          item.id === defect.id ? response : item
        )
      );

      alert("Defect status updated successfully!");
    } catch (error) {
      console.error("Defect status update failed:", error);
      alert("Failed to update defect status.");
    }
  };

  // Delete defect record
  const handleDelete = async (id: string) => {
    if (!canDeleteDefect) {
      alert("Only Admin can delete defect records.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this defect?")) {
      return;
    }

    try {
      await deleteDefect(id);

      setDefectList((previous) =>
        previous.filter((defect) => defect.id !== id)
      );

      alert("Defect deleted successfully!");
    } catch (error) {
      console.error("Defect deletion failed:", error);
      alert("Failed to delete defect.");
    }
  };

  // Search filtering
  const filteredDefects = defectList.filter((defect) =>
    `${defect.title} ${defect.description} ${defect.aircraftId} ${defect.severity} ${defect.reportedBy}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Dashboard statistics
  const total = defectList.length;

  const open = defectList.filter(
    (d) => d.status === "OPEN"
  ).length;

  const critical = defectList.filter(
    (d) => d.severity === "CRITICAL" && d.status === "OPEN"
  ).length;

  const resolved = defectList.filter(
    (d) => d.status === "RESOLVED"
  ).length;

  // Aircraft registration lookup
  const getAircraftName = (id: string) =>
    aircraftList.find((aircraft) => aircraft.id === id)
      ?.registrationNumber || id;

  if (loading) {
    return <div className="defect-page">Loading defect records...</div>;
  }

  return (
    <div className="defect-page">

      {/* Hero Banner */}
      <div className="defect-hero">
        <div className="defect-hero-overlay">
          <span className="defect-eyebrow">
            AIRCRAFTCARE / SAFETY MANAGEMENT
          </span>

          <h1>Defect & Incident Reporting</h1>

          <p>
            Identify aircraft defects, report safety concerns,
            and monitor maintenance resolution.
          </p>

          <div className="hero-warning">
            <span>⚠</span>
            Safety First — Report Every Defect
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="defect-stats">

        <div className="defect-stat">
          <span className="stat-icon blue">▤</span>
          <div>
            <p>Total Defects</p>
            <h2>{total}</h2>
          </div>
        </div>

        <div className="defect-stat">
          <span className="stat-icon orange">◷</span>
          <div>
            <p>Open Defects</p>
            <h2>{open}</h2>
          </div>
        </div>

        <div className="defect-stat">
          <span className="stat-icon red">⚠</span>
          <div>
            <p>Open Critical</p>
            <h2>{critical}</h2>
          </div>
        </div>

        <div className="defect-stat">
          <span className="stat-icon green">✓</span>
          <div>
            <p>Resolved</p>
            <h2>{resolved}</h2>
          </div>
        </div>

      </div>

      {/* Main Content */}
      <div className="defect-content">

        {/* Defect Report Form - Admin and Engineer */}
        {canCreateDefect && (
          <section className="defect-form-card">

            <div className="section-heading">
              <div>
                <span className="section-kicker">
                  SAFETY RECORD
                </span>

                <h2>Report a Defect</h2>

                <p>Enter the aircraft issue details below.</p>
              </div>

              <span className="heading-icon">⚠</span>
            </div>

            <form onSubmit={handleSubmit} className="defect-form">

              <label>
                Aircraft Registration

                <select
                  value={aircraftId}
                  onChange={(e) => setAircraftId(e.target.value)}
                  required
                >
                  <option value="">Select Aircraft</option>

                  {aircraftList.map((aircraft) => (
                    <option key={aircraft.id} value={aircraft.id}>
                      {aircraft.registrationNumber}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Defect Title

                <input
                  type="text"
                  placeholder="e.g. Engine oil leakage"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </label>

              <label>
                Defect Description

                <textarea
                  placeholder="Describe the defect, location, and observations..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  required
                />
              </label>

              <label>
                Severity Level

                <select
                  value={severity}
                  onChange={(e) =>
                    setSeverity(e.target.value as DefectSeverity)
                  }
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </label>

              <label>
                Reported By

                <input
                  type="text"
                  placeholder="Technician / Engineer name"
                  value={reportedBy}
                  onChange={(e) => setReportedBy(e.target.value)}
                  required
                />
              </label>

              <div className="severity-note">
                <span>ⓘ</span>
                Critical defects may affect flight readiness
                and require urgent action.
              </div>

              <button type="submit" className="defect-submit">
                + Submit Defect Report
              </button>

            </form>
          </section>
        )}

        {/* Defect Records Table */}
        <section className="defect-table-card">

          <div className="section-heading">
            <div>
              <span className="section-kicker">
                MAINTENANCE CONTROL
              </span>

              <h2>Defect Records</h2>

              <p>Track reported defects and their current status.</p>
            </div>

            <span className="records-count">
              {total} Records
            </span>
          </div>

          {/* Search */}
          <input
            className="defect-search"
            type="search"
            placeholder="Search aircraft, defect, severity..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="defect-table-wrap">

            <table className="defect-table">

              <thead>
                <tr>
                  <th>Aircraft</th>
                  <th>Defect</th>
                  <th>Severity</th>
                  <th>Reported By</th>
                  <th>Date</th>
                  <th>Status</th>
                  {canDeleteDefect && <th>Action</th>}
                </tr>
              </thead>

              <tbody>

                {filteredDefects.map((defect) => (

                  <tr key={defect.id}>

                    <td className="aircraft-cell">
                      {getAircraftName(defect.aircraftId)}
                    </td>

                    <td>
                      <strong>{defect.title}</strong>
                      <small>{defect.description}</small>
                    </td>

                    <td>
                      <span
                        className={`severity-badge ${defect.severity.toLowerCase()}`}
                      >
                        {defect.severity}
                      </span>
                    </td>

                    <td>{defect.reportedBy}</td>

                    <td>{defect.reportedDate}</td>

                    <td>
                      <select
                        className={`defect-status ${defect.status.toLowerCase()}`}
                        value={defect.status}
                        disabled={!canUpdateStatus}
                        onChange={(e) =>
                          handleStatusChange(
                            defect,
                            e.target.value as "OPEN" | "RESOLVED"
                          )
                        }
                      >
                        <option value="OPEN">OPEN</option>
                        <option value="RESOLVED">RESOLVED</option>
                      </select>
                    </td>

                    {canDeleteDefect && (
                      <td>
                        <button
                          type="button"
                          className="defect-delete"
                          onClick={() => handleDelete(defect.id)}
                        >
                          Delete
                        </button>
                      </td>
                    )}

                  </tr>

                ))}

                {filteredDefects.length === 0 && (
                  <tr>
                    <td
                      colSpan={canDeleteDefect ? 7 : 6}
                      className="empty-defects"
                    >
                      No defect records found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>
          </div>

        </section>

      </div>
    </div>
  );
};

export default DefectReporting;

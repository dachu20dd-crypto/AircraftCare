
import { useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  getAllAircraft,
  addAircraft,
  deleteAircraft,
} from "../services/aircraftApi";

import type { Aircraft } from "../services/aircraftApi";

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

function AircraftRegistry() {
  const [aircraftList, setAircraftList] = useState<Aircraft[]>([]);
  const [components, setComponents] = useState<AircraftComponent[]>([]);
  const [workOrders, setWorkOrders] = useState<MaintenanceWorkOrder[]>([]);
  const [defects, setDefects] = useState<DefectReport[]>([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Identify the logged-in user's role
  const storedUser = localStorage.getItem("aircraftcare_user");
  let currentRole = "";

  try {
    currentRole = storedUser ? JSON.parse(storedUser).role : "";
  } catch {
    currentRole = "";
  }

  const canManageAircraft = currentRole === "ADMIN";

  // Aircraft registration form
  const [form, setForm] = useState({
    registrationNumber: "",
    model: "",
    manufacturer: "",
    serialNumber: "",
    manufactureDate: "",
    totalFlightHours: 0,
  });

  // Load aircraft and all readiness-related records
  const fetchAircraft = async () => {
    setLoading(true);

    try {
      const [
        aircraftData,
        componentData,
        workOrderData,
        defectData,
      ] = await Promise.all([
        getAllAircraft(),
        getAllComponents(),
        getAllWorkOrders(),
        getAllDefects(),
      ]);

      setAircraftList(aircraftData);
      setComponents(componentData);
      setWorkOrders(workOrderData);
      setDefects(defectData);
    } catch (error) {
      console.error("Error fetching aircraft readiness data:", error);
      alert(
        "Unable to load aircraft data. Check Gateway and Spring Boot."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAircraft();
  }, []);

  // Calculate live aircraft readiness
  const getStatus = (aircraftId: string) => {
    return getAircraftReadiness(
      aircraftId,
      workOrders,
      defects,
      components
    );
  };

  // Status CSS class
  const getStatusClass = (status: string) => {
    if (status === "READY") return "fleet-ready";

    if (status === "NOT READY") return "fleet-not-ready";

    return "fleet-maintenance";
  };

  // Handle registration form changes
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]:
        name === "totalFlightHours"
          ? Number(value)
          : value,
    });
  };

  // Register aircraft
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!canManageAircraft) return;

    if (
      !form.registrationNumber.trim() ||
      !form.model.trim() ||
      !form.manufacturer.trim()
    ) {
      alert(
        "Please fill in Registration Number, Model and Manufacturer."
      );
      return;
    }

    const newAircraft: Aircraft = {
      id: crypto.randomUUID(),
      registrationNumber: form.registrationNumber
        .trim()
        .toUpperCase(),
      model: form.model.trim(),
      manufacturer: form.manufacturer.trim(),
      serialNumber: form.serialNumber.trim(),
      manufactureDate: form.manufactureDate,
      totalFlightHours: form.totalFlightHours,
      status: "READY",
    };

    try {
      const savedAircraft = await addAircraft(newAircraft);

      setAircraftList((previous) => [
        ...previous,
        savedAircraft,
      ]);

      setForm({
        registrationNumber: "",
        model: "",
        manufacturer: "",
        serialNumber: "",
        manufactureDate: "",
        totalFlightHours: 0,
      });

      alert("Aircraft registered successfully!");
    } catch (error) {
      console.error("Registration error:", error);
      alert(
        "Aircraft registration failed. Check Gateway and Spring Boot."
      );
    }
  };

  // Clear registration form
  const handleClear = () => {
    if (!canManageAircraft) return;

    setForm({
      registrationNumber: "",
      model: "",
      manufacturer: "",
      serialNumber: "",
      manufactureDate: "",
      totalFlightHours: 0,
    });
  };

  // Delete aircraft
  const handleDelete = async (
    id: string,
    registrationNumber: string
  ) => {
    if (!canManageAircraft) return;

    if (
      !window.confirm(
        `Delete aircraft ${registrationNumber}?`
      )
    ) {
      return;
    }

    try {
      await deleteAircraft(id);

      setAircraftList((previous) =>
        previous.filter((aircraft) => aircraft.id !== id)
      );

      alert("Aircraft deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      alert(
        "Aircraft deletion failed. Check Gateway and Spring Boot."
      );
    }
  };

  // Search aircraft
  const filteredAircraft = aircraftList.filter((aircraft) =>
    `${aircraft.registrationNumber} ${aircraft.model} ${aircraft.manufacturer}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="page-container aircraft-registry-page">

      {/* Aircraft Banner */}
      <div className="aircraft-hero">
        <div className="aircraft-hero-content">

          <span className="aircraft-hero-label">
            AIRCRAFTCARE / FLEET MANAGEMENT
          </span>

          <h1>✈ Aircraft Registry</h1>

          <p>
            Register, organize, and manage aircraft information
            for safe and efficient maintenance operations.
          </p>

          <div className="aircraft-hero-tag">
            <span className="hero-dot"></span>
            Fleet Registration & Management
          </div>

        </div>

        <div className="aircraft-total-card">
          <div className="aircraft-total-icon">✈</div>

          <div>
            <span>Total Aircraft</span>
            <h2>{aircraftList.length}</h2>
          </div>
        </div>
      </div>

      {/* Registration Form - Admin Only */}
      {canManageAircraft && (
        <div className="content-card aircraft-form-card">

          <div className="aircraft-form-heading">

            <div className="aircraft-form-icon">✈</div>

            <div>
              <h2>Register New Aircraft</h2>
              <p>
                Add a new aircraft to the maintenance system
              </p>
            </div>

            <span className="aircraft-form-decoration">✈</span>

          </div>

          <form
            onSubmit={handleSubmit}
            className="aircraft-form"
          >

            <label>
              Registration Number{" "}
              <span className="required-star">*</span>

              <input
                name="registrationNumber"
                placeholder="e.g. VT-ABC"
                value={form.registrationNumber}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Aircraft Model{" "}
              <span className="required-star">*</span>

              <input
                name="model"
                placeholder="e.g. Airbus A320, Boeing 737"
                value={form.model}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Manufacturer{" "}
              <span className="required-star">*</span>

              <input
                name="manufacturer"
                placeholder="e.g. Airbus, Boeing"
                value={form.manufacturer}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Serial Number

              <input
                name="serialNumber"
                placeholder="e.g. MSNA12345"
                value={form.serialNumber}
                onChange={handleChange}
              />
            </label>

            <label>
              Manufacture Date

              <input
                type="date"
                name="manufactureDate"
                value={form.manufactureDate}
                onChange={handleChange}
              />
            </label>

            <label>
              Total Flight Hours

              <input
                type="number"
                name="totalFlightHours"
                placeholder="Enter total flight hours"
                min="0"
                value={form.totalFlightHours}
                onChange={handleChange}
              />
            </label>

            <div className="aircraft-form-footer">

              <p>
                <span className="required-star">*</span>
                Required fields
              </p>

              <div className="aircraft-form-actions">

                <button
                  type="button"
                  className="aircraft-clear-btn"
                  onClick={handleClear}
                >
                  ↻ Clear
                </button>

                <button
                  type="submit"
                  className="primary-button aircraft-register-btn"
                >
                  + Register Aircraft
                </button>

              </div>
            </div>

          </form>
        </div>
      )}

      {/* Registered Aircraft Table */}
      <div className="content-card aircraft-list-card">

        <div className="table-heading aircraft-table-heading">

          <div>
            <h2>Registered Aircraft</h2>
            <p>View and manage your registered fleet</p>
          </div>

          <input
            className="search-input"
            placeholder="🔍 Search aircraft..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        <div className="table-wrapper">

          <table className="aircraft-table">

            <thead>
              <tr>
                <th>Registration</th>
                <th>Model</th>
                <th>Manufacturer</th>
                <th>Serial Number</th>
                <th>Flight Hours</th>
                <th>Status</th>

                {canManageAircraft && <th>Action</th>}
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan={canManageAircraft ? 7 : 6}
                    className="empty-message"
                  >
                    Loading aircraft from database...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredAircraft.map((aircraft) => {

                    const readinessStatus = getStatus(
                      aircraft.id
                    );

                    return (
                      <tr key={aircraft.id}>

                        <td>
                          <strong className="aircraft-registration">
                            ✈ {aircraft.registrationNumber}
                          </strong>
                        </td>

                        <td>{aircraft.model}</td>

                        <td>{aircraft.manufacturer}</td>

                        <td>
                          {aircraft.serialNumber || "-"}
                        </td>

                        <td>
                          <span className="aircraft-hours">
                            {aircraft.totalFlightHours} hrs
                          </span>
                        </td>

                        <td>
                          <span
                            className={`aircraft-ready-badge ${getStatusClass(
                              readinessStatus
                            )}`}
                          >
                            ● {readinessStatus}
                          </span>
                        </td>

                        {canManageAircraft && (
                          <td>
                            <button
                              className="delete-button aircraft-delete-btn"
                              onClick={() =>
                                handleDelete(
                                  aircraft.id,
                                  aircraft.registrationNumber
                                )
                              }
                            >
                              Delete
                            </button>
                          </td>
                        )}

                      </tr>
                    );
                  })}

                  {filteredAircraft.length === 0 && (
                    <tr>
                      <td
                        colSpan={canManageAircraft ? 7 : 6}
                        className="empty-message"
                      >
                        ✈ No aircraft found. Register an aircraft first.
                      </td>
                    </tr>
                  )}

                </>
              )}

            </tbody>

          </table>

        </div>
      </div>

    </div>
  );
}

export default AircraftRegistry;

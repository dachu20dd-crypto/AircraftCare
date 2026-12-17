
import "./ComponentTracking.css";
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  getAllComponents,
  addComponent,
  updateComponent,
  deleteComponent,
  type AircraftComponent,
} from "../services/componentApi";

import { getAllAircraft } from "../services/aircraftApi";
import type { Aircraft } from "../types";

export default function ComponentTracking() {
  const [components, setComponents] = useState<AircraftComponent[]>([]);
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Get logged-in user's role
  const storedUser = localStorage.getItem("aircraftcare_user");
  let currentRole = "";

  try {
    currentRole = storedUser ? JSON.parse(storedUser).role : "";
  } catch {
    currentRole = "";
  }

  const isAdmin = currentRole === "ADMIN";
  const isEngineer = currentRole === "ENGINEER";

  const canRegister = isAdmin;
  const canUpdateHours = isAdmin || isEngineer;
  const canDelete = isAdmin;

  // Registration form
  const [form, setForm] = useState({
    aircraftId: "",
    componentName: "",
    serialNumber: "",
    installationDate: "",
    totalLifeHours: 0,
    usedLifeHours: 0,
    warningThreshold: 100,
  });

  // Service-hour editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedHours, setEditedHours] = useState<number>(0);

  // Find aircraft registration number using its database ID
  const getAircraftRegistration = (aircraftId: string) => {
    const selectedAircraft = aircraft.find(
      (item) => item.id === aircraftId
    );

    return selectedAircraft?.registrationNumber || aircraftId;
  };

  // Load records from backend
  const loadData = async () => {
    try {
      const [componentData, aircraftData] = await Promise.all([
        getAllComponents(),
        getAllAircraft(),
      ]);

      setComponents(componentData);
      setAircraft(aircraftData);
    } catch (error) {
      console.error("Loading error:", error);
      alert("Failed to load component or aircraft records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle registration form changes
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "totalLifeHours" ||
        name === "usedLifeHours" ||
        name === "warningThreshold"
          ? Number(value)
          : value,
    }));
  };

  // Calculate component status
  const calculateStatus = (
    total: number,
    used: number,
    threshold: number
  ) => {
    const remaining = Math.max(total - used, 0);

    if (remaining <= 0) return "EXPIRED";
    if (remaining <= threshold) return "WARNING";

    return "ACTIVE";
  };

  // Register component - Admin only
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!canRegister) return;

    if (!form.aircraftId) {
      alert("Please select an aircraft.");
      return;
    }

    if (
      !form.componentName.trim() ||
      !form.serialNumber.trim() ||
      !form.installationDate
    ) {
      alert("Please fill all required fields.");
      return;
    }

    if (form.totalLifeHours <= 0) {
      alert("Total service life must be greater than zero.");
      return;
    }

    if (
      form.usedLifeHours < 0 ||
      form.usedLifeHours > form.totalLifeHours
    ) {
      alert("Used hours must be between 0 and total service life.");
      return;
    }

    if (form.warningThreshold < 0) {
      alert("Warning threshold cannot be negative.");
      return;
    }

    const remaining = form.totalLifeHours - form.usedLifeHours;

    const newComponent: AircraftComponent = {
      id: crypto.randomUUID(),
      aircraftId: form.aircraftId,
      componentName: form.componentName.trim(),
      serialNumber: form.serialNumber.trim(),
      installationDate: form.installationDate,
      totalLifeHours: form.totalLifeHours,
      usedLifeHours: form.usedLifeHours,
      warningThreshold: form.warningThreshold,
      maxLifeHours: form.totalLifeHours,
      remainingLifeHours: remaining,
      usedHours: form.usedLifeHours,
      status: calculateStatus(
        form.totalLifeHours,
        form.usedLifeHours,
        form.warningThreshold
      ),
    };

    try {
      await addComponent(newComponent);

      alert("Component registered successfully!");

      setForm({
        aircraftId: "",
        componentName: "",
        serialNumber: "",
        installationDate: "",
        totalLifeHours: 0,
        usedLifeHours: 0,
        warningThreshold: 100,
      });

      await loadData();
    } catch (error) {
      console.error("Registration error:", error);
      alert("Component registration failed. Check Gateway and Spring Boot.");
    }
  };

  // Start updating service hours - Admin and Engineer
  const startEditing = (component: AircraftComponent) => {
    if (!canUpdateHours) return;

    setEditingId(component.id);
    setEditedHours(Number(component.usedLifeHours));
  };

  // Save updated service hours
  const handleUpdateHours = async (component: AircraftComponent) => {
    if (!canUpdateHours) return;

    if (
      editedHours < 0 ||
      editedHours > Number(component.totalLifeHours)
    ) {
      alert("Used hours must be between 0 and total service life.");
      return;
    }

    const remaining = Math.max(
      Number(component.totalLifeHours) - editedHours,
      0
    );

    const updatedComponent: AircraftComponent = {
      ...component,
      usedLifeHours: editedHours,
      usedHours: editedHours,
      remainingLifeHours: remaining,
      status: calculateStatus(
        Number(component.totalLifeHours),
        editedHours,
        Number(component.warningThreshold)
      ),
    };

    try {
      await updateComponent(updatedComponent);

      alert("Component service hours updated successfully!");

      setEditingId(null);
      await loadData();
    } catch (error) {
      console.error("Update error:", error);
      alert("Failed to update service hours. Check Gateway and Spring Boot.");
    }
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingId(null);
    setEditedHours(0);
  };

  // Delete component - Admin only
  const handleDelete = async (id: string) => {
    if (!canDelete) return;

    if (!window.confirm("Are you sure you want to delete this component?")) {
      return;
    }

    try {
      await deleteComponent(id);
      await loadData();

      alert("Component deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete component.");
    }
  };

  // Calculate remaining life
  const getRemainingLife = (component: AircraftComponent) => {
    const total = Number(component.totalLifeHours || 0);
    const used = Number(component.usedLifeHours || 0);

    return Math.max(total - used, 0);
  };

  // Calculate status
  const getStatus = (component: AircraftComponent) => {
    return calculateStatus(
      Number(component.totalLifeHours || 0),
      Number(component.usedLifeHours || 0),
      Number(component.warningThreshold || 0)
    );
  };

  // Search components
  const filteredComponents = components.filter((component) => {
    const searchText = search.toLowerCase();

    const aircraftRegistration = getAircraftRegistration(
      component.aircraftId
    ).toLowerCase();

    return (
      component.aircraftId?.toLowerCase().includes(searchText) ||
      aircraftRegistration.includes(searchText) ||
      component.componentName?.toLowerCase().includes(searchText) ||
      component.serialNumber?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="component-page">
      <div className="component-heading">
        <h1>Component Life Tracking</h1>
        <p>Monitor aircraft component service life and expiry warnings.</p>
      </div>

      {/* Register Component - Admin Only */}
      {canRegister && (
        <section className="component-card">
          <h2>Register New Component</h2>

          <form className="component-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Aircraft</label>
              <select
                name="aircraftId"
                value={form.aircraftId}
                onChange={handleChange}
                required
              >
                <option value="">Select Aircraft</option>

                {aircraft.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.registrationNumber}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Component Name</label>
              <input
                type="text"
                name="componentName"
                value={form.componentName}
                onChange={handleChange}
                placeholder="Engine Component"
                required
              />
            </div>

            <div className="form-group">
              <label>Serial Number</label>
              <input
                type="text"
                name="serialNumber"
                value={form.serialNumber}
                onChange={handleChange}
                placeholder="ENG1001"
                required
              />
            </div>

            <div className="form-group">
              <label>Installation Date</label>
              <input
                type="date"
                name="installationDate"
                value={form.installationDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Total Service Life (Hours)</label>
              <input
                type="number"
                name="totalLifeHours"
                value={form.totalLifeHours}
                onChange={handleChange}
                min="1"
                required
              />
            </div>

            <div className="form-group">
              <label>Used Service Hours</label>
              <input
                type="number"
                name="usedLifeHours"
                value={form.usedLifeHours}
                onChange={handleChange}
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label>Warning Threshold (Hours)</label>
              <input
                type="number"
                name="warningThreshold"
                value={form.warningThreshold}
                onChange={handleChange}
                min="0"
                required
              />
            </div>

            <button className="register-button" type="submit">
              + Register Component
            </button>
          </form>
        </section>
      )}

      {/* Component Records */}
      <section className="component-card records-card">
        <div className="records-header">
          <h2>Component Records</h2>

          <input
            className="search-input"
            type="text"
            placeholder="Search component..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="empty-message">Loading components...</p>
        ) : (
          <div className="table-container">
            <table className="component-table">
              <thead>
                <tr>
                  <th>Aircraft</th>
                  <th>Component</th>
                  <th>Serial Number</th>
                  <th>Total Life</th>
                  <th>Used Life</th>
                  <th>Remaining Life</th>
                  <th>Status</th>
                  {(canUpdateHours || canDelete) && <th>Action</th>}
                </tr>
              </thead>

              <tbody>
                {filteredComponents.map((component) => {
                  const remaining = getRemainingLife(component);
                  const status = getStatus(component);
                  const isEditing = editingId === component.id;

                  return (
                    <tr key={component.id}>
                      <td>
                        {getAircraftRegistration(component.aircraftId)}
                      </td>
                      <td>{component.componentName}</td>
                      <td>{component.serialNumber}</td>
                      <td>{component.totalLifeHours} hrs</td>

                      <td>
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            max={component.totalLifeHours}
                            value={editedHours}
                            onChange={(e) =>
                              setEditedHours(Number(e.target.value))
                            }
                          />
                        ) : (
                          `${component.usedLifeHours} hrs`
                        )}
                      </td>

                      <td>
                        {isEditing
                          ? Math.max(
                              Number(component.totalLifeHours) - editedHours,
                              0
                            )
                          : remaining}{" "}
                        hrs
                      </td>

                      <td>
                        <span
                          className={`status-badge ${(
                            isEditing
                              ? calculateStatus(
                                  Number(component.totalLifeHours),
                                  editedHours,
                                  Number(component.warningThreshold)
                                )
                              : status
                          ).toLowerCase()}`}
                        >
                          ●{" "}
                          {isEditing
                            ? calculateStatus(
                                Number(component.totalLifeHours),
                                editedHours,
                                Number(component.warningThreshold)
                              )
                            : status}
                        </span>
                      </td>

                      {(canUpdateHours || canDelete) && (
                        <td>
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className="register-button"
                                onClick={() =>
                                  handleUpdateHours(component)
                                }
                              >
                                Save
                              </button>

                              <button
                                type="button"
                                onClick={cancelEditing}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              {canUpdateHours && (
                                <button
                                  type="button"
                                  onClick={() => startEditing(component)}
                                >
                                  Update Hours
                                </button>
                              )}

                              {canDelete && (
                                <button
                                  type="button"
                                  className="delete-button"
                                  onClick={() => handleDelete(component.id)}
                                >
                                  Delete
                                </button>
                              )}
                            </>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}

                {filteredComponents.length === 0 && (
                  <tr>
                    <td
                      colSpan={canUpdateHours || canDelete ? 8 : 7}
                      className="empty-message"
                    >
                      No components found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

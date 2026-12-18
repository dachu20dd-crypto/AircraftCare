
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../store/store";

import {
  addWorkOrder,
  setWorkOrders,
  updateWorkOrderStatus,
  deleteWorkOrder,
} from "../store/maintenanceSlice";

import type { MaintenanceWorkOrder } from "../types";

import {
  getAllWorkOrders,
  addWorkOrder as saveWorkOrder,
  updateWorkOrder as saveUpdatedWorkOrder,
  deleteWorkOrder as removeWorkOrder,
} from "../services/workOrderApi";

interface Aircraft {
  id: string;
  registrationNumber: string;
  model: string;
  manufacturer: string;
}

interface LoggedInUser {
  role?: string;
  username?: string;
  name?: string;
  fullName?: string;
  email?: string;
}

function MaintenanceOrders() {
  const dispatch = useDispatch<AppDispatch>();

  // Get logged-in user
  let currentUser: LoggedInUser = {};

  try {
    const storedUser = localStorage.getItem("aircraftcare_user");
    currentUser = storedUser ? JSON.parse(storedUser) : {};
  } catch {
    currentUser = {};
  }

  const currentRole = currentUser.role || "";

  const isAdmin = currentRole === "ADMIN";
  const isEngineer = currentRole === "ENGINEER";
  const isInspector = currentRole === "INSPECTION_OFFICER";
  const isOperations = currentRole === "OPERATIONS";

  // Role permissions
  const canCreate = isAdmin;
  const canDelete = isAdmin;
  const canUpdateCompletion = isEngineer;

  // Aircraft list
  const [aircraftList, setAircraftList] = useState<Aircraft[]>([]);

  // Work orders from Redux
  const workOrderList = useSelector(
    (state: RootState) => state.maintenance.workOrders
  );

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    aircraftId: "",
    title: "",
    description: "",
    assignedEngineer: "",
    startDate: "",
    dueDate: "",
  });

  // Local date
  const getToday = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const today = getToday();

  // Load aircraft
  useEffect(() => {
    const loadAircraft = async () => {
      try {
        const response = await axios.get<Aircraft[]>(
          "https://aircraftcare-gateway.onrender.com/api/aircraft"
        );

        setAircraftList(response.data);
      } catch (error) {
        console.error("Aircraft loading error:", error);
        alert("Failed to load aircraft from database.");
      }
    };

    loadAircraft();
  }, []);

  // Load work orders
  useEffect(() => {
    const loadWorkOrders = async () => {
      try {
        const data = await getAllWorkOrders();

        const normalizedData: MaintenanceWorkOrder[] = data.map(
          (order) => ({
            ...order,
            createdDate: order.createdDate || "",
            startDate: order.startDate || "",
            dueDate: order.dueDate || "",
            actualCompletionDate: order.actualCompletionDate || "",
            description: order.description || "",
            assignedEngineer: order.assignedEngineer || "",
          })
        );

        dispatch(setWorkOrders(normalizedData));
      } catch (error) {
        console.error("Failed to load work orders:", error);
        alert("Unable to load maintenance work orders from database.");
      }
    };

    loadWorkOrders();
  }, [dispatch]);

  // Form input
  const handleChange = (
    e: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Create work order - Admin only
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!canCreate) return;

    if (!form.aircraftId) {
      alert("Please select an aircraft.");
      return;
    }

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.assignedEngineer.trim() ||
      !form.startDate ||
      !form.dueDate
    ) {
      alert("Please fill in all work order details.");
      return;
    }

    if (form.startDate < today) {
      alert("Maintenance start date cannot be earlier than today.");
      return;
    }

    if (form.dueDate < form.startDate) {
      alert("Due date cannot be earlier than maintenance start date.");
      return;
    }

    const newWorkOrder: MaintenanceWorkOrder = {
      id: crypto.randomUUID(),
      aircraftId: form.aircraftId,
      title: form.title.trim(),
      description: form.description.trim(),
      assignedEngineer: form.assignedEngineer.trim(),
      createdDate: today,
      startDate: form.startDate,
      dueDate: form.dueDate,
      actualCompletionDate: "",
      status: "OPEN",
    };

    setLoading(true);

    try {
      const savedOrder = await saveWorkOrder(newWorkOrder);

      dispatch(addWorkOrder(savedOrder));

      setForm({
        aircraftId: "",
        title: "",
        description: "",
        assignedEngineer: "",
        startDate: "",
        dueDate: "",
      });

      alert("Maintenance Work Order created successfully!");
    } catch (error) {
      console.error("Failed to save work order:", error);
      alert("Failed to save work order to database.");
    } finally {
      setLoading(false);
    }
  };

  // Normalize engineer names to match Engineer 1 with engineer1
  const normalizeEngineerName = (value?: string) =>
    (value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

  const engineerIdentifiers = [
    currentUser.username,
    currentUser.name,
    currentUser.fullName,
    currentUser.email,
  ]
    .filter(Boolean)
    .map((value) => normalizeEngineerName(String(value)));

  // Engineer sees only assigned work orders.
  // Other roles can view all work orders.
  const roleFilteredOrders = isEngineer
    ? workOrderList.filter((order) =>
        engineerIdentifiers.includes(
          normalizeEngineerName(order.assignedEngineer)
        )
      )
    : workOrderList;

  // Search work orders
  const filteredWorkOrders = roleFilteredOrders.filter((order) => {
    const aircraft = aircraftList.find(
      (item) => item.id === order.aircraftId
    );

    return (
      `${order.title} ${order.description} ${order.assignedEngineer} ${
        aircraft?.registrationNumber ?? ""
      }`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  });

  // Calculate schedule status
  const getScheduleStatus = (order: MaintenanceWorkOrder) => {
    if (order.status === "APPROVED") return "APPROVED";

    if (
      order.actualCompletionDate ||
      order.status === "COMPLETED"
    ) {
      return "COMPLETED";
    }

    if (today < order.startDate) return "OPEN";

    if (today > order.dueDate) return "OVERDUE";

    if (today === order.dueDate) return "DUE TODAY";

    return "IN_PROGRESS";
  };

  // Status badge colors
  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "wo-open";

      case "IN_PROGRESS":
        return "wo-progress";

      case "DUE TODAY":
        return "wo-due";

      case "OVERDUE":
        return "wo-overdue";

      case "COMPLETED":
        return "wo-completed";

      case "APPROVED":
        return "wo-approved";

      default:
        return "";
    }
  };

  // Statistics
  const openCount = roleFilteredOrders.filter(
    (order) => getScheduleStatus(order) === "OPEN"
  ).length;

  const progressCount = roleFilteredOrders.filter(
    (order) => getScheduleStatus(order) === "IN_PROGRESS"
  ).length;

  const completedCount = roleFilteredOrders.filter(
    (order) =>
      order.status === "COMPLETED" ||
      order.status === "APPROVED"
  ).length;

  const overdueCount = roleFilteredOrders.filter(
    (order) => getScheduleStatus(order) === "OVERDUE"
  ).length;

  const dueTodayCount = roleFilteredOrders.filter(
    (order) => getScheduleStatus(order) === "DUE TODAY"
  ).length;

  // Update completion date - Engineer only
  const handleCompletionDateChange = async (
    order: MaintenanceWorkOrder,
    completionDate: string
  ) => {
    if (!canUpdateCompletion) return;

    if (order.status === "APPROVED") {
      alert("Approved work orders cannot be changed.");
      return;
    }

    if (
      completionDate &&
      completionDate < order.startDate
    ) {
      alert("Completion date cannot be earlier than the start date.");
      return;
    }

    if (
      completionDate &&
      completionDate > today
    ) {
      alert("Completion date cannot be in the future.");
      return;
    }

    const updatedOrder: MaintenanceWorkOrder = {
      ...order,
      actualCompletionDate: completionDate,
      status: completionDate ? "COMPLETED" : "IN_PROGRESS",
    };

    try {
      const savedOrder = await saveUpdatedWorkOrder(
        order.id,
        updatedOrder
      );

      dispatch(
        updateWorkOrderStatus({
          id: savedOrder.id,
          status: savedOrder.status,
          actualCompletionDate:
            savedOrder.actualCompletionDate || "",
        })
      );

      if (completionDate) {
        alert(
          "Work completed and submitted for inspection."
        );
      }
    } catch (error) {
      console.error("Failed to update work order:", error);
      alert("Failed to update work order in database.");
    }
  };

  // Delete work order - Admin only
  const handleDelete = async (order: MaintenanceWorkOrder) => {
    if (!canDelete) return;

    if (
      !window.confirm(
        `Delete work order ${order.title}?`
      )
    ) {
      return;
    }

    try {
      await removeWorkOrder(order.id);
      dispatch(deleteWorkOrder(order.id));

      alert("Work order deleted successfully!");
    } catch (error) {
      console.error("Failed to delete work order:", error);
      alert("Failed to delete work order from database.");
    }
  };

  return (
    <div className="maintenance-page">

      {/* Hero Section */}
      <section className="maintenance-hero">
        <div className="maintenance-hero-content">
          <span className="maintenance-eyebrow">
            AIRCRAFTCARE / ENGINEERING OPERATIONS
          </span>

          <h1>Maintenance Work Orders</h1>

          <p>
            Plan, assign and monitor aircraft maintenance activities
            to support fleet safety and operational readiness.
          </p>

          <div className="maintenance-hero-tag">
            <span>✈</span> Maintenance Control Center
          </div>
        </div>
      </section>

      {/* Overview Heading */}
      <div className="maintenance-section-heading">
        <div>
          <h2>Work Order Overview</h2>
          <p>Current maintenance activity and task progress</p>
        </div>

        <span className="maintenance-live">
          <span /> OPERATIONS
        </span>
      </div>

      {/* Statistics */}
      <div className="maintenance-stats">

        <div className="maintenance-stat">
          <div className="maintenance-stat-icon navy-icon">▤</div>
          <div>
            <p>Total Work Orders</p>
            <h2>{roleFilteredOrders.length}</h2>
          </div>
        </div>

        <div className="maintenance-stat">
          <div className="maintenance-stat-icon orange-icon">◷</div>
          <div>
            <p>Open</p>
            <h2>{openCount}</h2>
          </div>
        </div>

        <div className="maintenance-stat">
          <div className="maintenance-stat-icon blue-icon">⚙</div>
          <div>
            <p>In Progress</p>
            <h2>{progressCount}</h2>
          </div>
        </div>

        <div className="maintenance-stat">
          <div className="maintenance-stat-icon green-icon">✓</div>
          <div>
            <p>Completed</p>
            <h2>{completedCount}</h2>
          </div>
        </div>

        <div className="maintenance-stat">
          <div className="maintenance-stat-icon red-icon">!</div>
          <div>
            <p>Overdue</p>
            <h2>{overdueCount}</h2>
          </div>
        </div>

        <div className="maintenance-stat">
          <div className="maintenance-stat-icon orange-icon">◷</div>
          <div>
            <p>Due Today</p>
            <h2>{dueTodayCount}</h2>
          </div>
        </div>

      </div>

      {/* Create Work Order - Admin Only */}
      {canCreate && (
        <div className="maintenance-form-card">

          <div className="maintenance-card-heading">
            <div className="maintenance-heading-icon">＋</div>

            <div>
              <h2>Create Maintenance Work Order</h2>
              <p>Assign a maintenance task to an aircraft and engineer</p>
            </div>
          </div>

          {aircraftList.length === 0 && (
            <p className="empty-message">
              Loading aircraft or no aircraft available. Check Aircraft Registry and backend.
            </p>
          )}

          <form onSubmit={handleSubmit} className="maintenance-form">

            <label>
              Aircraft Registration

              <select
                name="aircraftId"
                value={form.aircraftId}
                onChange={handleChange}
                required
              >
                <option value="">Select Aircraft</option>

                {aircraftList.map((aircraft) => (
                  <option key={aircraft.id} value={aircraft.id}>
                    {aircraft.registrationNumber} - {aircraft.model}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Work Order Title

              <input
                name="title"
                placeholder="Example: Engine Inspection"
                value={form.title}
                onChange={handleChange}
                required
              />
            </label>

            <label className="maintenance-full-width">
              Maintenance Description

              <textarea
                name="description"
                placeholder="Describe the maintenance task and required work..."
                value={form.description}
                onChange={handleChange}
                rows={4}
                required
              />
            </label>

            <label>
              Assigned Engineer

              <input
                name="assignedEngineer"
                placeholder="Enter engineer username (e.g. engineer1)"
                value={form.assignedEngineer}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Maintenance Start Date

              <input
                type="date"
                name="startDate"
                min={today}
                value={form.startDate}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Maintenance Due Date

              <input
                type="date"
                name="dueDate"
                min={form.startDate || today}
                value={form.dueDate}
                onChange={handleChange}
                required
              />
            </label>

            <button
              type="submit"
              className="maintenance-submit"
              disabled={loading || aircraftList.length === 0}
            >
              {loading ? "Saving Work Order..." : "+ Create Work Order"}
            </button>

          </form>
        </div>
      )}

      {/* Maintenance Records */}
      <div className="maintenance-records-card">

        <div className="maintenance-records-heading">
          <div>
            <h2>Maintenance Task Records</h2>

            <p>
              {isEngineer
                ? "View and update your assigned maintenance tasks"
                : isInspector
                ? "Review maintenance tasks before inspection and approval"
                : isOperations
                ? "View maintenance schedules and task progress"
                : "Manage maintenance schedules and task assignments"}
            </p>
          </div>

          <input
            className="maintenance-search"
            placeholder="Search aircraft, task or engineer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-wrapper">

          <table className="maintenance-table">

            <thead>
              <tr>
                <th>Aircraft</th>
                <th>Work Order</th>
                <th>Description</th>
                <th>Engineer</th>
                <th>Created</th>
                <th>Start Date</th>
                <th>Due Date</th>
                <th>Completion Date</th>
                <th>Status</th>
                {canDelete && <th>Action</th>}
              </tr>
            </thead>

            <tbody>

              {filteredWorkOrders.map((order) => {
                const aircraft = aircraftList.find(
                  (item) => item.id === order.aircraftId
                );

                const scheduleStatus = getScheduleStatus(order);

                return (
                  <tr key={order.id}>

                    <td>
                      <span className="maintenance-aircraft-code">
                        ✈ {aircraft?.registrationNumber ?? order.aircraftId}
                      </span>
                    </td>

                    <td>
                      <strong>{order.title}</strong>
                    </td>

                    <td>{order.description}</td>

                    <td>{order.assignedEngineer}</td>

                    <td>{order.createdDate}</td>

                    <td>{order.startDate}</td>

                    <td>
                      <span
                        className={
                          scheduleStatus === "OVERDUE"
                            ? "overdue-date"
                            : ""
                        }
                      >
                        {order.dueDate}
                      </span>
                    </td>

                    {/* Completion Date - Engineer Only */}
                    <td>
                      <input
                        type="date"
                        value={order.actualCompletionDate || ""}
                        min={order.startDate}
                        max={today}
                        disabled={
                          !canUpdateCompletion ||
                          order.status === "APPROVED"
                        }
                        onChange={(e) =>
                          handleCompletionDateChange(
                            order,
                            e.target.value
                          )
                        }
                        style={{
                          padding: "8px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "6px",
                          fontSize: "13px",
                          width: "145px",
                          background:
                            !canUpdateCompletion ||
                            order.status === "APPROVED"
                              ? "#f1f5f9"
                              : "#ffffff",
                        }}
                      />
                    </td>

                    {/* Status */}
                    <td>
                      <div className="maintenance-status-cell">
                        <span
                          className={`maintenance-status ${getStatusColor(
                            scheduleStatus
                          )}`}
                        >
                          {scheduleStatus}
                        </span>
                      </div>
                    </td>

                    {/* Delete - Admin Only */}
                    {canDelete && (
                      <td>
                        <button
                          className="maintenance-delete"
                          onClick={() => handleDelete(order)}
                        >
                          Delete
                        </button>
                      </td>
                    )}

                  </tr>
                );
              })}

              {filteredWorkOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={canDelete ? 10 : 9}
                    className="empty-message"
                  >
                    {isEngineer
                      ? "No work orders are assigned to your account."
                      : "No maintenance work orders found."}
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>
      </div>

    </div>
  );
}

export default MaintenanceOrders;

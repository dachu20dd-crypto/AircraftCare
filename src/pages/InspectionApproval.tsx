
import "./InspectionApproval.css";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../store/store";

import { updateWorkOrderStatus } from "../store/maintenanceSlice";

import {
  getAllInspections,
  addInspection,
  updateInspection,
  deleteInspection,
} from "../services/inspectionApi";

import {
  updateWorkOrder as saveUpdatedWorkOrder,
} from "../services/workOrderApi";

import type {
  InspectionRecord,
  MaintenanceWorkOrder,
} from "../types";

interface InspectionForm {
  workOrderId: string;
  inspectorName: string;
  inspectionDate: string;
  remarks: string;
}

export default function InspectionApproval() {
  const dispatch = useDispatch<AppDispatch>();

  const workOrders = useSelector(
    (state: RootState) => state.maintenance.workOrders
  );

  const aircraft = useSelector(
    (state: RootState) => state.aircraft.aircraft
  );

  const [inspections, setInspections] = useState<InspectionRecord[]>([]);

  const [form, setForm] = useState<InspectionForm>({
    workOrderId: "",
    inspectorName: "",
    inspectionDate: new Date().toISOString().split("T")[0],
    remarks: "",
  });

  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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
  const isInspector = currentRole === "INSPECTION_OFFICER";

  // Only Inspection Officer can approve maintenance
  const canApprove = isInspector;
  const canDelete = isAdmin;

  // Load inspection records from database
  const loadInspections = async () => {
    try {
      const data = await getAllInspections();
      setInspections(data);
    } catch (error) {
      console.error("Failed to load inspection records:", error);
      setMessage("Unable to load inspection records from database.");
    }
  };

  useEffect(() => {
    loadInspections();
  }, []);

  // Completed work orders waiting for inspection
  const completedOrders = workOrders.filter((order) => {
    if (order.status !== "COMPLETED") return false;

    const existingInspection = inspections.find(
      (item) => item.workOrderId === order.id
    );

    return !existingInspection || !existingInspection.approved;
  });

  // Approved work orders
  const approvedOrders = workOrders.filter(
    (order) => order.status === "APPROVED"
  );

  // Selected work order
  const selectedOrder = workOrders.find(
    (order) => order.id === form.workOrderId
  );

  // Search inspection records
  const filteredInspections = inspections.filter((inspection) => {
    const order = workOrders.find(
      (item) => item.id === inspection.workOrderId
    );

    const aircraftInfo = aircraft.find(
      (item) => item.id === inspection.aircraftId
    );

    const text = `
      ${inspection.id}
      ${inspection.workOrderId}
      ${order?.title ?? ""}
      ${aircraftInfo?.registrationNumber ?? inspection.aircraftId}
      ${inspection.inspectorName}
      ${inspection.approved ? "approved" : "pending"}
    `.toLowerCase();

    return text.includes(search.toLowerCase());
  });

  // Approve completed maintenance work
  const handleApprove = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    if (!canApprove) {
      setMessage("Only an Inspection Officer can approve maintenance.");
      return;
    }

    if (!form.workOrderId) {
      setMessage("Please select a completed work order.");
      return;
    }

    if (!form.inspectorName.trim()) {
      setMessage("Please enter the Inspection Officer name.");
      return;
    }

    if (!form.inspectionDate) {
      setMessage("Please select the inspection date.");
      return;
    }

    if (!form.remarks.trim()) {
      setMessage("Please enter the inspection remarks.");
      return;
    }

    if (!selectedOrder || selectedOrder.status !== "COMPLETED") {
      setMessage("Only completed work orders can be approved.");
      return;
    }

    const existingInspection = inspections.find(
      (item) => item.workOrderId === form.workOrderId
    );

    if (existingInspection?.approved) {
      setMessage("This work order has already been approved.");
      return;
    }

    const inspectionData: InspectionRecord = {
      id: existingInspection?.id || `I${Date.now()}`,
      workOrderId: selectedOrder.id,
      aircraftId: selectedOrder.aircraftId,
      inspectorName: form.inspectorName.trim(),
      inspectionDate: form.inspectionDate,
      remarks: form.remarks.trim(),
      approved: true,
    };

    let inspectionSaved = false;

    try {
      setLoading(true);

      // Step 1: Save or update inspection record in database
      if (existingInspection) {
        await updateInspection(
          existingInspection.id,
          inspectionData
        );
      } else {
        await addInspection(inspectionData);
      }

      inspectionSaved = true;

      // Step 2: Update work order in PostgreSQL
      const updatedOrder: MaintenanceWorkOrder = {
        ...selectedOrder,
        status: "APPROVED",
      };

      const savedOrder = await saveUpdatedWorkOrder(
        selectedOrder.id,
        updatedOrder
      );

      // Step 3: Update Redux after successful backend save
      dispatch(
        updateWorkOrderStatus({
          id: savedOrder.id,
          status: savedOrder.status,
          actualCompletionDate:
            savedOrder.actualCompletionDate || "",
        })
      );

      // Step 4: Update local inspection records
      setInspections((previous) => {
        const withoutOldRecord = previous.filter(
          (item) => item.id !== inspectionData.id
        );

        return [inspectionData, ...withoutOldRecord];
      });

      setMessage(
        `Work Order ${savedOrder.id} approved and saved successfully!`
      );

      setForm({
        workOrderId: "",
        inspectorName: "",
        inspectionDate: new Date().toISOString().split("T")[0],
        remarks: "",
      });
    } catch (error) {
      console.error("Inspection approval failed:", error);

      // Roll back inspection changes if work-order update fails
      if (inspectionSaved) {
        try {
          if (existingInspection) {
            await updateInspection(
              existingInspection.id,
              existingInspection
            );
          } else {
            await deleteInspection(inspectionData.id);
          }
        } catch (rollbackError) {
          console.error("Inspection rollback failed:", rollbackError);
        }
      }

      setMessage(
        "Approval failed. Please check Gateway and Spring Boot."
      );
    } finally {
      setLoading(false);
    }
  };

  // Delete inspection record - Admin only
  const handleDelete = async (id: string) => {
    if (!canDelete) {
      setMessage("Only Admin can delete inspection records.");
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this inspection record?"
    );

    if (!confirmDelete) return;

    try {
      await deleteInspection(id);

      setInspections((previous) =>
        previous.filter((item) => item.id !== id)
      );

      setMessage("Inspection record deleted successfully.");
    } catch (error) {
      console.error("Delete inspection failed:", error);
      setMessage("Failed to delete inspection record.");
    }
  };

  return (
    <div className="inspection-page">

      {/* Header */}
      <div className="inspection-header">
        <div>
          <p className="inspection-eyebrow">
            AIRCRAFTCARE / QUALITY & SAFETY
          </p>

          <h1>Inspection & Approval</h1>

          <p>
            Verify completed maintenance work and authorize aircraft
            maintenance records.
          </p>
        </div>

        <div className="inspection-header-badge">
          <span>✈</span>
          Inspection Control
        </div>
      </div>

      {/* Statistics */}
      <div className="inspection-stats">

        <div className="inspection-stat-card">
          <span>Pending Inspection</span>
          <h2>{completedOrders.length}</h2>
          <p>Awaiting officer approval</p>
        </div>

        <div className="inspection-stat-card">
          <span>Approved Work Orders</span>
          <h2>{approvedOrders.length}</h2>
          <p>Maintenance verified</p>
        </div>

        <div className="inspection-stat-card">
          <span>Total Inspection Records</span>
          <h2>{inspections.length}</h2>
          <p>Database records</p>
        </div>

      </div>

      <div className="inspection-content">

        {/* Inspection Form - Inspection Officer Only */}
        {canApprove && (
          <section className="inspection-form-card">

            <div className="inspection-section-heading">
              <div>
                <h2>Inspection Verification</h2>
                <p>Review and approve completed maintenance</p>
              </div>

              <span className="inspection-icon">✓</span>
            </div>

            {message && (
              <div className="inspection-message">
                {message}
              </div>
            )}

            <form onSubmit={handleApprove}>

              <div className="inspection-field">
                <label>Completed Work Order</label>

                <select
                  value={form.workOrderId}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      workOrderId: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select Work Order</option>

                  {completedOrders.map((order) => {
                    const aircraftInfo = aircraft.find(
                      (item) => item.id === order.aircraftId
                    );

                    return (
                      <option key={order.id} value={order.id}>
                        {order.title} -{" "}
                        {aircraftInfo?.registrationNumber ?? order.aircraftId}
                      </option>
                    );
                  })}
                </select>

                {completedOrders.length === 0 && (
                  <small>
                    No completed work orders are currently waiting for inspection.
                  </small>
                )}
              </div>

              {selectedOrder && (
                <div className="inspection-order-preview">
                  <h3>Work Order Details</h3>

                  <p>
                    <strong>Task:</strong> {selectedOrder.title}
                  </p>

                  <p>
                    <strong>Description:</strong>{" "}
                    {selectedOrder.description}
                  </p>

                  <p>
                    <strong>Assigned Engineer:</strong>{" "}
                    {selectedOrder.assignedEngineer}
                  </p>

                  <p>
                    <strong>Aircraft:</strong>{" "}
                    {aircraft.find(
                      (item) => item.id === selectedOrder.aircraftId
                    )?.registrationNumber ?? selectedOrder.aircraftId}
                  </p>

                  <p>
                    <strong>Completion Date:</strong>{" "}
                    {selectedOrder.actualCompletionDate || "Not recorded"}
                  </p>
                </div>
              )}

              <div className="inspection-field">
                <label>Inspection Officer</label>

                <input
                  type="text"
                  placeholder="Enter officer name"
                  value={form.inspectorName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      inspectorName: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="inspection-field">
                <label>Inspection Date</label>

                <input
                  type="date"
                  value={form.inspectionDate}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      inspectionDate: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="inspection-field">
                <label>Inspection Remarks</label>

                <textarea
                  placeholder="Enter inspection observations, verification details, and safety remarks..."
                  rows={4}
                  value={form.remarks}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      remarks: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <button
                type="submit"
                className="inspection-approve-btn"
                disabled={completedOrders.length === 0 || loading}
              >
                {loading
                  ? "Saving Inspection..."
                  : "✓ Approve Work Order"}
              </button>

            </form>
          </section>
        )}

        {/* Messages for other roles */}
        {!canApprove && message && (
          <div className="inspection-message">
            {message}
          </div>
        )}

        {/* Inspection Records */}
        <section className="inspection-table-card">

          <div className="inspection-section-heading">
            <div>
              <h2>Maintenance Verification Records</h2>
              <p>Track maintenance completion and approval status</p>
            </div>
          </div>

          {/* Search */}
          <input
            type="text"
            className="inspection-search"
            placeholder="Search task, aircraft, officer, or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="inspection-table-wrapper">
            <table className="inspection-table">

              <thead>
                <tr>
                  <th>Work Order</th>
                  <th>Aircraft</th>
                  <th>Inspector</th>
                  <th>Inspection Date</th>
                  <th>Status</th>
                  {canDelete && <th>Action</th>}
                </tr>
              </thead>

              <tbody>
                {filteredInspections.map((inspection) => {
                  const order = workOrders.find(
                    (item) => item.id === inspection.workOrderId
                  );

                  const aircraftInfo = aircraft.find(
                    (item) => item.id === inspection.aircraftId
                  );

                  return (
                    <tr key={inspection.id}>

                      <td>
                        <strong>
                          {order?.title ?? inspection.workOrderId}
                        </strong>
                        <small>{inspection.workOrderId}</small>
                      </td>

                      <td>
                        {aircraftInfo?.registrationNumber ??
                          inspection.aircraftId}
                      </td>

                      <td>{inspection.inspectorName}</td>

                      <td>{inspection.inspectionDate}</td>

                      <td>
                        <span
                          className={`inspection-status ${
                            inspection.approved
                              ? "approved"
                              : "pending"
                          }`}
                        >
                          {inspection.approved ? "APPROVED" : "PENDING"}
                        </span>
                      </td>

                      {canDelete && (
                        <td>
                          <button
                            type="button"
                            className="inspection-delete-btn"
                            onClick={() => handleDelete(inspection.id)}
                          >
                            Delete
                          </button>
                        </td>
                      )}

                    </tr>
                  );
                })}

                {filteredInspections.length === 0 && (
                  <tr>
                    <td
                      colSpan={canDelete ? 6 : 5}
                      className="inspection-empty"
                    >
                      No inspection records found.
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
}

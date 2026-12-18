
import axios from "axios";

const API_URL = "https://aircraftcare-gateway.onrender.com/api/work-orders";

export interface MaintenanceWorkOrder {
  id: string;
  aircraftId: string;
  title: string;
  description: string;
  assignedEngineer: string;
  createdDate: string;
  startDate: string;
  dueDate: string;
  actualCompletionDate: string;
  status: "OPEN" | "IN_PROGRESS" | "COMPLETED" | "APPROVED";
}

// Get all work orders
export const getAllWorkOrders = async (): Promise<MaintenanceWorkOrder[]> => {
  const response = await axios.get(API_URL);
  return response.data;
};

// Get work order by ID
export const getWorkOrderById = async (
  id: string
): Promise<MaintenanceWorkOrder> => {
  const response = await axios.get(`${API_URL}/${id}`);
  return response.data;
};

// Create work order
export const addWorkOrder = async (
  workOrder: MaintenanceWorkOrder
): Promise<MaintenanceWorkOrder> => {
  const response = await axios.post(API_URL, workOrder);
  return response.data;
};

// Update work order
export const updateWorkOrder = async (
  id: string,
  workOrder: MaintenanceWorkOrder
): Promise<MaintenanceWorkOrder> => {
  const response = await axios.put(`${API_URL}/${id}`, workOrder);
  return response.data;
};

// Delete work order
export const deleteWorkOrder = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};

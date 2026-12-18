
import axios from "axios";
import type { InspectionRecord } from "../types";

const API_URL = "https://aircraftcare-gateway.onrender.com/api/inspections";

// Get all inspections
export const getAllInspections = async (): Promise<InspectionRecord[]> => {
  const response = await axios.get<InspectionRecord[]>(API_URL);
  return response.data;
};

// Get inspection by ID
export const getInspectionById = async (
  id: string
): Promise<InspectionRecord> => {
  const response = await axios.get<InspectionRecord>(`${API_URL}/${id}`);
  return response.data;
};

// Add inspection
export const addInspection = async (
  inspection: InspectionRecord
): Promise<InspectionRecord> => {
  const response = await axios.post<InspectionRecord>(API_URL, inspection);
  return response.data;
};

// Update inspection / approval
export const updateInspection = async (
  id: string,
  inspection: InspectionRecord
): Promise<InspectionRecord> => {
  const response = await axios.put<InspectionRecord>(
    `${API_URL}/${id}`,
    inspection
  );
  return response.data;
};

// Delete inspection
export const deleteInspection = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};

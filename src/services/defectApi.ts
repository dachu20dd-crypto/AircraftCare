
import axios from "axios";
import type { DefectReport } from "../types";

const API_URL = "https://aircraftcare-gateway.onrender.com/api/defects";

export const getAllDefects = async (): Promise<DefectReport[]> => {
  const response = await axios.get<DefectReport[]>(API_URL);
  return response.data;
};

export const getDefectById = async (
  id: string
): Promise<DefectReport> => {
  const response = await axios.get<DefectReport>(`${API_URL}/${id}`);
  return response.data;
};

export const addDefect = async (
  defect: DefectReport
): Promise<DefectReport> => {
  const response = await axios.post<DefectReport>(API_URL, defect);
  return response.data;
};

export const updateDefect = async (
  id: string,
  defect: DefectReport
): Promise<DefectReport> => {
  const response = await axios.put<DefectReport>(
    `${API_URL}/${id}`,
    defect
  );
  return response.data;
};

export const updateDefectStatus = async (
  defect: DefectReport,
  status: "OPEN" | "RESOLVED"
): Promise<DefectReport> => {
  const updatedDefect = { ...defect, status };
  return updateDefect(defect.id, updatedDefect);
};

export const deleteDefect = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};

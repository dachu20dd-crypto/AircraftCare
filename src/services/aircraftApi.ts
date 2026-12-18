import axios from "axios";

const API_URL =
  "https://aircraftcare-gateway.onrender.com/api/aircraft";

export interface Aircraft {
  id: string;
  registrationNumber: string;
  model: string;
  manufacturer: string;
  serialNumber: string;
  manufactureDate: string;
  totalFlightHours: number;
  status: "READY" | "MAINTENANCE" | "NOT_READY";
}

export const getAllAircraft = async (): Promise<Aircraft[]> => {
  const response = await axios.get<Aircraft[]>(API_URL);
  return response.data;
};

export const addAircraft = async (
  aircraft: Aircraft
): Promise<Aircraft> => {
  const response = await axios.post<Aircraft>(API_URL, aircraft);
  return response.data;
};

export const deleteAircraft = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};
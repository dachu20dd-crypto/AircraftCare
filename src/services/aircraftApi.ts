
import axios from "axios";

const API_URL = "https://aircraftcare-gateway.onrender.com/api/aircraft";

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

// Fetch all aircraft
export const getAllAircraft = async (): Promise<Aircraft[]> => {
  const response = await axios.get(API_URL);
  return response.data;
};

// Register aircraft
export const addAircraft = async (
  aircraft: Aircraft
): Promise<Aircraft> => {
  const response = await axios.post(API_URL, aircraft);
  return response.data;
};

// Delete aircraft
export const deleteAircraft = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};

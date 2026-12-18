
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
  status: string;
}

export const getAllAircraft = async (): Promise<Aircraft[]> => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const getAircraftById = async (id: string): Promise<Aircraft> => {
  const response = await axios.get(`${API_URL}/${id}`);
  return response.data;
};

export const addAircraft = async (aircraft: Aircraft): Promise<Aircraft> => {
  const response = await axios.post(API_URL, aircraft);
  return response.data;
};

export const updateAircraft = async (
  id: string,
  aircraft: Aircraft
): Promise<Aircraft> => {
  const response = await axios.put(`${API_URL}/${id}`, aircraft);
  return response.data;
};

export const deleteAircraft = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};

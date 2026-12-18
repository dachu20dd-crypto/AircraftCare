
import axios from "axios";

const API_URL = "https://aircraftcare-gateway.onrender.com/api/components";

export interface AircraftComponent {
  id: string;
  aircraftId: string;
  componentName: string;
  serialNumber: string;
  installationDate: string;
  totalLifeHours: number;
  usedLifeHours: number;
  warningThreshold: number;
  maxLifeHours: number;
  remainingLifeHours: number;
  usedHours: number;
  status: string;
}

// GET: Fetch all components
export const getAllComponents = async (): Promise<AircraftComponent[]> => {
  const response = await axios.get<AircraftComponent[]>(API_URL);
  return response.data;
};

// GET: Fetch component by ID
export const getComponentById = async (
  id: string
): Promise<AircraftComponent> => {
  const response = await axios.get<AircraftComponent>(`${API_URL}/${id}`);
  return response.data;
};

// POST: Register new component
export const addComponent = async (
  component: AircraftComponent
): Promise<AircraftComponent> => {
  const response = await axios.post<AircraftComponent>(
    API_URL,
    component
  );
  return response.data;
};

// PUT: Update component details and service hours
export const updateComponent = async (
  component: AircraftComponent
): Promise<AircraftComponent> => {
  const response = await axios.put<AircraftComponent>(
    `${API_URL}/${component.id}`,
    component
  );
  return response.data;
};

// DELETE: Delete component by ID
export const deleteComponent = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};

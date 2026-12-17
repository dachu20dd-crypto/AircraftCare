
export type AircraftStatus =
  | "READY"
  | "MAINTENANCE"
  | "NOT_READY";

export type ComponentStatus = "ACTIVE" | "WARNING" | "EXPIRED";

export type WorkOrderStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "APPROVED";

export type DefectSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type DefectStatus = "OPEN" | "RESOLVED";

// Aircraft Registry
export interface Aircraft {
  id: string;
  registrationNumber: string;
  model: string;
  manufacturer: string;
  serialNumber: string;
  manufactureDate: string;
  totalFlightHours: number;
  status: AircraftStatus;
}

// Component Life Tracking
export interface AircraftComponent {
  id: string;
  aircraftId: string;
  componentName: string;
  serialNumber: string;
  installationDate: string;
  totalLifeHours: number;
  usedLifeHours: number;
  warningThreshold: number;
}

// Maintenance Work Orders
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
  status: WorkOrderStatus;
}

// Defect and Incident Reporting
export interface DefectReport {
  id: string;
  aircraftId: string;
  title: string;
  description: string;
  severity: DefectSeverity;
  reportedBy: string;
  reportedDate: string;
  status: DefectStatus;
}

// Inspection and Approval
export interface InspectionRecord {
  id: string;
  workOrderId: string;
  aircraftId: string;
  inspectorName: string;
  inspectionDate: string;
  remarks: string;
  approved: boolean;
}

// Audit and Reports
export interface AuditRecord {
  id: string;
  user: string;
  action: string;
  entityType: string;
  entityId: string;
  timestamp: string;
}

// Authentication and Access Control
export interface User {
  id: string;
  username: string;
  role: "ADMIN" | "ENGINEER" | "INSPECTION_OFFICER";
}

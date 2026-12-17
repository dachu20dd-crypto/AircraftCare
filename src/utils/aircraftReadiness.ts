
export type ReadinessStatus =
  | "READY"
  | "MAINTENANCE"
  | "NOT READY";

interface WorkOrder {
  aircraftId: string;
  status: string;
  dueDate?: string;
}

interface Defect {
  aircraftId: string;
  status: string;
  severity: string;
}

interface Component {
  aircraftId: string;
  totalLifeHours: number;
  usedLifeHours: number;
}

const normalizeStatus = (status = "") =>
  status.trim().toUpperCase().replace(/[\s-]+/g, "_");

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDateOnly = (date?: string) =>
  date ? date.slice(0, 10) : "";

export function getAircraftReadiness(
  aircraftId: string,
  workOrders: WorkOrder[],
  defects: Defect[],
  components: Component[]
): ReadinessStatus {
  const today = getLocalDate();

  const aircraftOrders = workOrders.filter(
    (order) => order.aircraftId === aircraftId
  );

  const aircraftDefects = defects.filter(
    (defect) =>
      defect.aircraftId === aircraftId &&
      normalizeStatus(defect.status) === "OPEN"
  );

  const aircraftComponents = components.filter(
    (component) => component.aircraftId === aircraftId
  );

  const hasCriticalDefect = aircraftDefects.some(
    (defect) =>
      normalizeStatus(defect.severity) === "CRITICAL"
  );

  const hasOverdueMaintenance = aircraftOrders.some(
    (order) => {
      const status = normalizeStatus(order.status);

      return (
        ![
          "APPROVED",
          "COMPLETED",
          "PENDING_INSPECTION",
          "PENDING_APPROVAL",
          "SUBMITTED_FOR_INSPECTION",
        ].includes(status) &&
        !!order.dueDate &&
        getDateOnly(order.dueDate) < today
      );
    }
  );

  const hasExpiredComponent = aircraftComponents.some(
    (component) =>
      component.totalLifeHours -
        component.usedLifeHours <= 0
  );

  if (
    hasCriticalDefect ||
    hasOverdueMaintenance ||
    hasExpiredComponent
  ) {
    return "NOT READY";
  }

  const hasActiveMaintenance = aircraftOrders.some(
    (order) =>
      [
        "OPEN",
        "IN_PROGRESS",
        "COMPLETED",
        "PENDING_INSPECTION",
        "PENDING_APPROVAL",
        "SUBMITTED_FOR_INSPECTION",
        "REJECTED",
        "REWORK",
      ].includes(normalizeStatus(order.status))
  );

  if (hasActiveMaintenance) {
    return "MAINTENANCE";
  }

  return "READY";
}

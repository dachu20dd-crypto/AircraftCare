
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { MaintenanceWorkOrder, WorkOrderStatus } from "../types";

interface MaintenanceState {
  workOrders: MaintenanceWorkOrder[];
}

const initialState: MaintenanceState = {
  workOrders: [],
};

const maintenanceSlice = createSlice({
  name: "maintenance",
  initialState,

  reducers: {
    // Load work orders from backend into Redux
    setWorkOrders: (
      state,
      action: PayloadAction<MaintenanceWorkOrder[]>
    ) => {
      state.workOrders = action.payload;
    },

    // Add a new maintenance work order
    addWorkOrder: (
      state,
      action: PayloadAction<MaintenanceWorkOrder>
    ) => {
      state.workOrders.push(action.payload);
    },

    // Update complete work order details
    updateWorkOrder: (
      state,
      action: PayloadAction<MaintenanceWorkOrder>
    ) => {
      const index = state.workOrders.findIndex(
        (item) => item.id === action.payload.id
      );

      if (index !== -1) {
        state.workOrders[index] = action.payload;
      }
    },

    // Update status and actual completion date
    updateWorkOrderStatus: (
      state,
      action: PayloadAction<{
        id: string;
        status: WorkOrderStatus;
        actualCompletionDate?: string;
      }>
    ) => {
      const order = state.workOrders.find(
        (item) => item.id === action.payload.id
      );

      if (order) {
        order.status = action.payload.status;

        if (action.payload.actualCompletionDate !== undefined) {
          order.actualCompletionDate =
            action.payload.actualCompletionDate;
        }
      }
    },

    // Delete a work order
    deleteWorkOrder: (
      state,
      action: PayloadAction<string>
    ) => {
      state.workOrders = state.workOrders.filter(
        (item) => item.id !== action.payload
      );
    },
  },
});

export const {
  setWorkOrders,
  addWorkOrder,
  updateWorkOrder,
  updateWorkOrderStatus,
  deleteWorkOrder,
} = maintenanceSlice.actions;

export default maintenanceSlice.reducer;

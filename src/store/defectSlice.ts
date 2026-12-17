
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { DefectReport, DefectStatus } from "../types";

interface DefectState {
  defects: DefectReport[];
}

const initialState: DefectState = {
  defects: [],
};

const defectSlice = createSlice({
  name: "defects",
  initialState,
  reducers: {
    addDefect: (state, action: PayloadAction<DefectReport>) => {
      state.defects.push(action.payload);
    },

    updateDefect: (state, action: PayloadAction<DefectReport>) => {
      const index = state.defects.findIndex(
        (item) => item.id === action.payload.id
      );

      if (index !== -1) {
        state.defects[index] = action.payload;
      }
    },

    updateDefectStatus: (
      state,
      action: PayloadAction<{ id: string; status: DefectStatus }>
    ) => {
      const defect = state.defects.find(
        (item) => item.id === action.payload.id
      );

      if (defect) {
        defect.status = action.payload.status;
      }
    },

    deleteDefect: (state, action: PayloadAction<string>) => {
      state.defects = state.defects.filter(
        (item) => item.id !== action.payload
      );
    },
  },
});

export const {
  addDefect,
  updateDefect,
  updateDefectStatus,
  deleteDefect,
} = defectSlice.actions;

export default defectSlice.reducer;

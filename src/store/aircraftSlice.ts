
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Aircraft } from "../types";

interface AircraftState {
  aircraft: Aircraft[];
}

const initialState: AircraftState = {
  aircraft: [],
};

const aircraftSlice = createSlice({
  name: "aircraft",
  initialState,
  reducers: {
    addAircraft: (state, action: PayloadAction<Aircraft>) => {
      state.aircraft.push(action.payload);
    },

    updateAircraft: (state, action: PayloadAction<Aircraft>) => {
      const index = state.aircraft.findIndex(
        (item) => item.id === action.payload.id
      );

      if (index !== -1) {
        state.aircraft[index] = action.payload;
      }
    },

    deleteAircraft: (state, action: PayloadAction<string>) => {
      state.aircraft = state.aircraft.filter(
        (item) => item.id !== action.payload
      );
    },
  },
});

export const { addAircraft, updateAircraft, deleteAircraft } =
  aircraftSlice.actions;

export default aircraftSlice.reducer;

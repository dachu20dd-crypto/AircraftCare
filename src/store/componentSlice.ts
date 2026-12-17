import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { AircraftComponent } from "../types";

interface ComponentState {
  components: AircraftComponent[];
}

const initialState: ComponentState = {
  components: [],
};

const componentSlice = createSlice({
  name: "components",
  initialState,
  reducers: {
    addComponent: (state, action: PayloadAction<AircraftComponent>) => {
      state.components.push(action.payload);
    },

    updateComponent: (state, action: PayloadAction<AircraftComponent>) => {
      const index = state.components.findIndex(
        (component) => component.id === action.payload.id
      );

      if (index !== -1) {
        state.components[index] = action.payload;
      }
    },

    deleteComponent: (state, action: PayloadAction<string>) => {
      state.components = state.components.filter(
        (component) => component.id !== action.payload
      );
    },
  },
});

export const {
  addComponent,
  updateComponent,
  deleteComponent,
} = componentSlice.actions;

export default componentSlice.reducer;
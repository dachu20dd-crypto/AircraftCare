
import { configureStore } from "@reduxjs/toolkit";
import aircraftReducer from "./aircraftSlice";
import maintenanceReducer from "./maintenanceSlice";
import defectReducer from "./defectSlice";
import componentReducer from "./componentSlice";

export const store = configureStore({
  reducer: {
    aircraft: aircraftReducer,
    maintenance: maintenanceReducer,
    defects: defectReducer,
    components: componentReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

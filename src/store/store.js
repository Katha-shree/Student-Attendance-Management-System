import { configureStore } from "@reduxjs/toolkit";
import studentsReducer from "./studentsSlice";
import attendanceReducer from "./attendanceSlice";
import filtersReducer from "./filtersSlice";
import { attendanceMiddleware, loadAttendanceState } from "./middleware";

export function createAttendanceStore(preloadedOverride) {
  const persisted = preloadedOverride ?? loadAttendanceState();

  return configureStore({
    reducer: {
      students: studentsReducer,
      attendance: attendanceReducer,
      filters: filtersReducer,
    },
    preloadedState: persisted
      ? {
          students: persisted.students,
          attendance: persisted.attendance,
          filters: persisted.filters,
        }
      : undefined,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(attendanceMiddleware),
  });
}

export const store = createAttendanceStore();
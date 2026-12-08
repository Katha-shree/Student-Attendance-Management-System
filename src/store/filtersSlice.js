import { createSlice } from "@reduxjs/toolkit";
import { SUBJECTS } from "./attendanceSlice";

const todayIso = new Date().toISOString().slice(0, 10);

const initialState = {
  // Roster search & filter
  studentSearch: "",
  departmentFilter: "ALL",
  semesterFilter: "ALL",
  sectionFilter: "ALL",

  // Class marking context
  classDate: todayIso,
  classSubject: SUBJECTS[0],
  classSemester: "Sem 5",
  classSection: "A",

  // Threshold & report filters
  thresholdPercent: 45,
  reportMode: "daily", // 'daily' | 'monthly'
  reportStudentId: "ALL",
  reportSubject: "ALL",
  reportSemester: "ALL",
  startDate: "",
  endDate: "",
};

const filtersSlice = createSlice({
  name: "filters",
  initialState,
  reducers: {
    setStudentSearch(state, action) {
      state.studentSearch = action.payload;
    },
    setDepartmentFilter(state, action) {
      state.departmentFilter = action.payload;
    },
    setSemesterFilter(state, action) {
      state.semesterFilter = action.payload;
    },
    setSectionFilter(state, action) {
      state.sectionFilter = action.payload;
    },
    resetRosterFilters(state) {
      state.studentSearch = "";
      state.departmentFilter = "ALL";
      state.semesterFilter = "ALL";
      state.sectionFilter = "ALL";
    },
    setClassContext(state, action) {
      Object.assign(state, action.payload);
    },
    setThresholdPercent(state, action) {
      const val = Number(action.payload);
      if (!Number.isNaN(val) && val >= 0 && val <= 100) {
        state.thresholdPercent = val;
      }
    },
    setReportMode(state, action) {
      state.reportMode = action.payload;
    },
    setReportFilters(state, action) {
      Object.assign(state, action.payload);
    },
    resetReportFilters(state) {
      state.reportStudentId = "ALL";
      state.reportSubject = "ALL";
      state.reportSemester = "ALL";
      state.startDate = "";
      state.endDate = "";
    },
  },
});

export const {
  setStudentSearch,
  setDepartmentFilter,
  setSemesterFilter,
  setSectionFilter,
  resetRosterFilters,
  setClassContext,
  setThresholdPercent,
  setReportMode,
  setReportFilters,
  resetReportFilters,
} = filtersSlice.actions;

export const selectFilters = (state) => state.filters;

export default filtersSlice.reducer;
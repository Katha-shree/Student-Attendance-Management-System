import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export const SUBJECTS = [
  "Data Structures & Algorithms",
  "Database Management Systems",
  "Operating Systems",
  "Computer Networks",
];

// Status codes: P = Present, A = Absent, PL = Internship placed, E = Official Engagement
const todayIso = new Date().toISOString().slice(0, 10);

const SEED_LOGS = [
  {
    recordId: `${todayIso}__STU-101__Data Structures & Algorithms`,
    date: todayIso,
    subject: "Data Structures & Algorithms",
    semester: "Sem 5",
    section: "A",
    studentId: "STU-101",
    status: "P",
  },
  {
    recordId: `${todayIso}__STU-102__Data Structures & Algorithms`,
    date: todayIso,
    subject: "Data Structures & Algorithms",
    semester: "Sem 5",
    section: "A",
    studentId: "STU-102",
    status: "A",
  },
  {
    recordId: "2026-11-18__STU-101__Database Management Systems",
    date: "2026-11-18",
    subject: "Database Management Systems",
    semester: "Sem 5",
    section: "A",
    studentId: "STU-101",
    status: "PL",
  },
  {
    recordId: "2026-11-19__STU-102__Database Management Systems",
    date: "2026-11-19",
    subject: "Database Management Systems",
    semester: "Sem 5",
    section: "A",
    studentId: "STU-102",
    status: "E",
  },
];

export const saveAttendanceBatchAsync = createAsyncThunk(
  "attendance/saveAttendanceBatchAsync",
  async (entries, { rejectWithValue }) => {
    if (!Array.isArray(entries) || entries.length === 0) {
      return rejectWithValue("No attendance entries provided to save.");
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
    return entries.map((entry) => ({
      ...entry,
      recordId: `${entry.date}__${entry.studentId}__${entry.subject}`,
    }));
  }
);

const initialState = {
  logs: SEED_LOGS,
  saveStatus: "idle", // 'idle' | 'saving' | 'succeeded' | 'failed'
  feedback: null,
  error: null,
};

const attendanceSlice = createSlice({
  name: "attendance",
  initialState,
  reducers: {
    // Upserts single record by studentId + subject + date to prevent duplicates
    upsertAttendanceRecord(state, action) {
      const { date, subject, semester, section, studentId, status } =
        action.payload;
      const recordId = `${date}__${studentId}__${subject}`;
      const existingIndex = state.logs.findIndex(
        (item) => item.recordId === recordId
      );

      const cleanRecord = {
        recordId,
        date,
        subject,
        semester,
        section,
        studentId,
        status,
      };

      if (existingIndex >= 0) {
        state.logs[existingIndex] = cleanRecord;
        state.feedback = `Updated ${studentId} (${subject}) on ${date} to ${status}.`;
      } else {
        state.logs.push(cleanRecord);
        state.feedback = `Marked ${studentId} (${subject}) on ${date} as ${status}.`;
      }
      state.error = null;
    },
    deleteAttendanceRecord(state, action) {
      const recordId = action.payload;
      state.logs = state.logs.filter((item) => item.recordId !== recordId);
      state.feedback = "Removed attendance entry.";
    },
    clearAttendanceFeedback(state) {
      state.feedback = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveAttendanceBatchAsync.pending, (state) => {
        state.saveStatus = "saving";
        state.error = null;
      })
      .addCase(saveAttendanceBatchAsync.fulfilled, (state, action) => {
        state.saveStatus = "succeeded";
        state.error = null;
        for (const incoming of action.payload) {
          const idx = state.logs.findIndex(
            (r) => r.recordId === incoming.recordId
          );
          if (idx >= 0) {
            state.logs[idx] = incoming;
          } else {
            state.logs.push(incoming);
          }
        }
        state.feedback = `Saved ${action.payload.length} attendance record(s) centrally.`;
      })
      .addCase(saveAttendanceBatchAsync.rejected, (state, action) => {
        state.saveStatus = "failed";
        state.error = action.payload || "Failed to save attendance batch.";
      });
  },
});

export const {
  upsertAttendanceRecord,
  deleteAttendanceRecord,
  clearAttendanceFeedback,
} = attendanceSlice.actions;

export const selectAttendanceLogs = (state) => state.attendance.logs;
export const selectAttendanceMeta = (state) => state.attendance;

export default attendanceSlice.reducer;
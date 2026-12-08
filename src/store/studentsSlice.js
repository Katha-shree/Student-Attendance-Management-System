import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

const SEED_STUDENTS = [
  {
    id: "STU-101",
    name: "Aarav Sen",
    department: "CSE",
    semester: "Sem 5",
    section: "A",
    email: "aarav.sen@college.edu",
  },
  {
    id: "STU-102",
    name: "Diya Roy",
    department: "CSE",
    semester: "Sem 5",
    section: "A",
    email: "diya.roy@college.edu",
  },
  {
    id: "STU-103",
    name: "Rohan Das",
    department: "ECE",
    semester: "Sem 5",
    section: "B",
    email: "rohan.das@college.edu",
  },
  {
    id: "STU-104",
    name: "Ananya Paul",
    department: "IT",
    semester: "Sem 3",
    section: "A",
    email: "ananya.paul@college.edu",
  },
];

export const fetchInitialStudents = createAsyncThunk(
  "students/fetchInitialStudents",
  async ({ shouldFail = false } = {}, { rejectWithValue }) => {
    await new Promise((resolve) => setTimeout(resolve, 120));
    if (shouldFail) {
      return rejectWithValue("Failed to sync student roster from server.");
    }
    return SEED_STUDENTS;
  }
);

const initialState = {
  records: SEED_STUDENTS,
  status: "succeeded", // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

const studentsSlice = createSlice({
  name: "students",
  initialState,
  reducers: {
    addStudent(state, action) {
      const incoming = action.payload;
      const cleanId = incoming.id.trim().toUpperCase();
      const exists = state.records.some(
        (s) => s.id.toUpperCase() === cleanId
      );
      if (exists) {
        state.error = `Student ID ${cleanId} already exists.`;
        return;
      }
      state.error = null;
      state.records.push({
        ...incoming,
        id: cleanId,
        name: incoming.name.trim(),
        email: incoming.email.trim(),
      });
    },
    updateStudent(state, action) {
      const { originalId, updated } = action.payload;
      const idx = state.records.findIndex((s) => s.id === originalId);
      if (idx === -1) return;
      const nextId = updated.id.trim().toUpperCase();
      const conflict = state.records.some(
        (s, i) => i !== idx && s.id.toUpperCase() === nextId
      );
      if (conflict) {
        state.error = `Another student already uses ID ${nextId}.`;
        return;
      }
      state.error = null;
      state.records[idx] = {
        ...updated,
        id: nextId,
        name: updated.name.trim(),
        email: updated.email.trim(),
      };
    },
    deleteStudent(state, action) {
      const idToRemove = action.payload;
      state.records = state.records.filter((s) => s.id !== idToRemove);
    },
    clearStudentError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInitialStudents.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchInitialStudents.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;
        if (state.records.length === 0) {
          state.records = action.payload;
        }
      })
      .addCase(fetchInitialStudents.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Could not load student records.";
      });
  },
});

export const {
  addStudent,
  updateStudent,
  deleteStudent,
  clearStudentError,
} = studentsSlice.actions;

export const selectAllStudents = (state) => state.students.records;
export const selectStudentsMeta = (state) => state.students;

export default studentsSlice.reducer;
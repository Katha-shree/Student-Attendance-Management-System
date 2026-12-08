export const attendanceMiddleware = (store) => (next) => (action) => {
  if (typeof action?.type === "string" && !action.type.startsWith("@@")) {
    console.info("[Attendance Redux Monitor]", action.type, {
      at: new Date().toISOString(),
    });
  }

  const result = next(action);

  if (typeof window !== "undefined") {
    try {
      const state = store.getState();
      window.localStorage.setItem(
        "student_attendance_redux_v1",
        JSON.stringify({
          students: state.students,
          attendance: state.attendance,
          filters: state.filters,
        })
      );
    } catch {
      // Ignore storage quota or restricted context errors
    }
  }

  return result;
};

export function loadAttendanceState() {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem("student_attendance_redux_v1");
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}
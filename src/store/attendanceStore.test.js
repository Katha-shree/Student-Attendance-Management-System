import { describe, expect, it } from "vitest";
import { createAttendanceStore } from "./store";
import { addStudent } from "./studentsSlice";
import {
  saveAttendanceBatchAsync,
  upsertAttendanceRecord,
} from "./attendanceSlice";
import { setThresholdPercent } from "./filtersSlice";
import {
  selectAttendanceCounts,
  selectStudentPercentages,
} from "./selectors";

describe("Assignment 13 Student Attendance System", () => {
  it("prevents duplicate entries on upsert, calculates percentages, and flags below-threshold students", async () => {
    const store = createAttendanceStore({
      students: {
        records: [
          {
            id: "STU-201",
            name: "Riya Sen",
            department: "CSE",
            semester: "Sem 5",
            section: "A",
            email: "riya@college.edu",
          },
        ],
        status: "succeeded",
        error: null,
      },
      attendance: {
        logs: [],
        saveStatus: "idle",
        feedback: null,
        error: null,
      },
      filters: {
        studentSearch: "",
        departmentFilter: "ALL",
        semesterFilter: "ALL",
        sectionFilter: "ALL",
        classDate: "2026-12-08",
        classSubject: "Operating Systems",
        classSemester: "Sem 5",
        classSection: "A",
        thresholdPercent: 45,
        reportMode: "daily",
        reportStudentId: "ALL",
        reportSubject: "ALL",
        reportSemester: "ALL",
        startDate: "",
        endDate: "",
      },
    });

    store.dispatch(
      upsertAttendanceRecord({
        date: "2026-12-08",
        subject: "Operating Systems",
        semester: "Sem 5",
        section: "A",
        studentId: "STU-201",
        status: "A",
      })
    );
    // Duplicate key should update rather than add a second row
    store.dispatch(
      upsertAttendanceRecord({
        date: "2026-12-08",
        subject: "Operating Systems",
        semester: "Sem 5",
        section: "A",
        studentId: "STU-201",
        status: "P",
      })
    );

    expect(store.getState().attendance.logs).toHaveLength(1);
    expect(store.getState().attendance.logs[0].status).toBe("P");

    await store.dispatch(
      saveAttendanceBatchAsync([
        {
          date: "2026-12-09",
          subject: "Operating Systems",
          semester: "Sem 5",
          section: "A",
          studentId: "STU-201",
          status: "A",
        },
        {
          date: "2026-12-10",
          subject: "Operating Systems",
          semester: "Sem 5",
          section: "A",
          studentId: "STU-201",
          status: "A",
        },
      ])
    );

    // 1 attended out of 3 = 33.3%, which is below 45%
    const percentages = selectStudentPercentages(store.getState());
    expect(percentages[0].percentage).toBe(33.3);
    expect(percentages[0].belowThreshold).toBe(true);

    const counts = selectAttendanceCounts(store.getState());
    expect(counts.present).toBe(1);
    expect(counts.absent).toBe(2);

    store.dispatch(setThresholdPercent(30));
    expect(selectStudentPercentages(store.getState())[0].belowThreshold).toBe(
      false
    );

    store.dispatch(
      addStudent({
        id: "STU-202",
        name: "Kabir Roy",
        department: "ECE",
        semester: "Sem 5",
        section: "B",
        email: "kabir@college.edu",
      })
    );
    expect(store.getState().students.records).toHaveLength(2);
  });
});
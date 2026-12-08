import { createSelector } from "@reduxjs/toolkit";
import { selectAllStudents } from "./studentsSlice";
import { selectAttendanceLogs } from "./attendanceSlice";
import { selectFilters } from "./filtersSlice";

// P and E count as attended; A and PL are non-present (PL tracked distinctly for summary)
export function isAttendedStatus(status) {
  return status === "P" || status === "E";
}

export const selectFilteredStudents = createSelector(
  [selectAllStudents, selectFilters],
  (students, filters) => {
    const q = filters.studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQuery =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q);
      const matchesDept =
        filters.departmentFilter === "ALL" ||
        s.department === filters.departmentFilter;
      const matchesSem =
        filters.semesterFilter === "ALL" ||
        s.semester === filters.semesterFilter;
      const matchesSec =
        filters.sectionFilter === "ALL" || s.section === filters.sectionFilter;
      return matchesQuery && matchesDept && matchesSem && matchesSec;
    });
  }
);

export const selectClassRosterWithStatus = createSelector(
  [selectAllStudents, selectAttendanceLogs, selectFilters],
  (students, logs, filters) => {
    const registered = students.filter(
      (s) => s.semester === filters.classSemester && s.section === filters.classSection
    );

    return registered.map((student) => {
      const recordId = `${filters.classDate}__${student.id}__${filters.classSubject}`;
      const match = logs.find((item) => item.recordId === recordId);
      return {
        ...student,
        currentStatus: match ? match.status : "UNMARKED",
        hasSavedEntry: Boolean(match),
      };
    });
  }
);

export const selectFilteredReportLogs = createSelector(
  [selectAllStudents, selectAttendanceLogs, selectFilters],
  (students, logs, filters) => {
    const studentMap = new Map(students.map((s) => [s.id, s]));
    return logs.filter((entry) => {
      const student = studentMap.get(entry.studentId);
      if (
        filters.reportStudentId !== "ALL" &&
        entry.studentId !== filters.reportStudentId
      ) {
        return false;
      }
      if (
        filters.reportSubject !== "ALL" &&
        entry.subject !== filters.reportSubject
      ) {
        return false;
      }
      if (filters.reportSemester !== "ALL") {
        const sem = entry.semester || student?.semester;
        if (sem !== filters.reportSemester) return false;
      }
      if (filters.startDate && entry.date < filters.startDate) {
        return false;
      }
      if (filters.endDate && entry.date > filters.endDate) {
        return false;
      }
      return true;
    });
  }
);

export const selectAttendanceCounts = createSelector(
  [selectAllStudents, selectFilteredReportLogs],
  (students, logs) => {
    let present = 0;
    let absent = 0;
    let placed = 0;
    let engagement = 0;

    for (const item of logs) {
      if (item.status === "P") present += 1;
      else if (item.status === "A") absent += 1;
      else if (item.status === "PL") placed += 1;
      else if (item.status === "E") engagement += 1;
    }

    return {
      totalStudents: students.length,
      totalEntries: logs.length,
      present,
      absent,
      placed,
      engagement,
    };
  }
);

export const selectStudentPercentages = createSelector(
  [selectAllStudents, selectAttendanceLogs, selectFilters],
  (students, logs, filters) => {
    return students.map((student) => {
      const studentLogs = logs.filter((l) => {
        if (l.studentId !== student.id) return false;
        if (
          filters.reportSubject !== "ALL" &&
          l.subject !== filters.reportSubject
        ) {
          return false;
        }
        return true;
      });

      const totalClasses = studentLogs.length;
      const attendedClasses = studentLogs.filter((l) =>
        isAttendedStatus(l.status)
      ).length;
      const percentage =
        totalClasses === 0
          ? 0
          : Number(((attendedClasses / totalClasses) * 100).toFixed(1));

      return {
        ...student,
        totalClasses,
        attendedClasses,
        percentage,
        belowThreshold: percentage < filters.thresholdPercent,
      };
    });
  }
);

export const selectGroupedSummaries = createSelector(
  [selectAllStudents, selectFilteredReportLogs, selectFilters],
  (students, logs, filters) => {
    const nameById = new Map(students.map((s) => [s.id, s.name]));

    const bySubjectMap = new Map();
    const byStudentMap = new Map();
    const byPeriodMap = new Map();

    for (const log of logs) {
      // By Subject
      const subRow = bySubjectMap.get(log.subject) || {
        key: log.subject,
        total: 0,
        attended: 0,
        absent: 0,
        placed: 0,
        engagement: 0,
      };
      subRow.total += 1;
      if (isAttendedStatus(log.status)) subRow.attended += 1;
      if (log.status === "A") subRow.absent += 1;
      if (log.status === "PL") subRow.placed += 1;
      if (log.status === "E") subRow.engagement += 1;
      bySubjectMap.set(log.subject, subRow);

      // By Student
      const stuKey = `${log.studentId} — ${nameById.get(log.studentId) || "Unknown"}`;
      const stuRow = byStudentMap.get(stuKey) || {
        key: stuKey,
        total: 0,
        attended: 0,
        absent: 0,
        placed: 0,
        engagement: 0,
      };
      stuRow.total += 1;
      if (isAttendedStatus(log.status)) stuRow.attended += 1;
      if (log.status === "A") stuRow.absent += 1;
      if (log.status === "PL") stuRow.placed += 1;
      if (log.status === "E") stuRow.engagement += 1;
      byStudentMap.set(stuKey, stuRow);

      // Daily or Monthly Period
      const periodKey =
        filters.reportMode === "monthly" ? log.date.slice(0, 7) : log.date;
      const perRow = byPeriodMap.get(periodKey) || {
        key: periodKey,
        total: 0,
        attended: 0,
        absent: 0,
        placed: 0,
        engagement: 0,
      };
      perRow.total += 1;
      if (isAttendedStatus(log.status)) perRow.attended += 1;
      if (log.status === "A") perRow.absent += 1;
      if (log.status === "PL") perRow.placed += 1;
      if (log.status === "E") perRow.engagement += 1;
      byPeriodMap.set(periodKey, perRow);
    }

    const finalize = (map) =>
      Array.from(map.values()).map((row) => ({
        ...row,
        percentage:
          row.total === 0
            ? 0
            : Number(((row.attended / row.total) * 100).toFixed(1)),
      }));

    return {
      bySubject: finalize(bySubjectMap),
      byStudent: finalize(byStudentMap),
      byPeriod: finalize(byPeriodMap).sort((a, b) => a.key.localeCompare(b.key)),
    };
  }
);
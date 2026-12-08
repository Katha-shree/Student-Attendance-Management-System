import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addStudent,
  clearStudentError,
  deleteStudent,
  selectStudentsMeta,
  updateStudent,
} from "./store/studentsSlice";
import {
  clearAttendanceFeedback,
  deleteAttendanceRecord,
  saveAttendanceBatchAsync,
  selectAttendanceMeta,
  SUBJECTS,
  upsertAttendanceRecord,
} from "./store/attendanceSlice";
import {
  resetReportFilters,
  resetRosterFilters,
  selectFilters,
  setClassContext,
  setDepartmentFilter,
  setReportFilters,
  setReportMode,
  setSectionFilter,
  setSemesterFilter,
  setStudentSearch,
  setThresholdPercent,
} from "./store/filtersSlice";
import {
  selectAttendanceCounts,
  selectClassRosterWithStatus,
  selectFilteredReportLogs,
  selectFilteredStudents,
  selectGroupedSummaries,
  selectStudentPercentages,
} from "./store/selectors";

const STATUS_OPTIONS = [
  { code: "P", label: "Present (P)" },
  { code: "A", label: "Absent (A)" },
  { code: "PL", label: "Internship Placed (PL)" },
  { code: "E", label: "Official Engagement (E)" },
];

export default function App() {
  const dispatch = useDispatch();

  const filteredStudents = useSelector(selectFilteredStudents);
  const studentsMeta = useSelector(selectStudentsMeta);
  const classRoster = useSelector(selectClassRosterWithStatus);
  const filteredLogs = useSelector(selectFilteredReportLogs);
  const attendanceMeta = useSelector(selectAttendanceMeta);
  const counts = useSelector(selectAttendanceCounts);
  const studentPercentages = useSelector(selectStudentPercentages);
  const summaries = useSelector(selectGroupedSummaries);
  const filters = useSelector(selectFilters);

  const [tab, setTab] = useState("attendance"); // 'attendance' | 'students' | 'reports'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    id: "",
    name: "",
    department: "CSE",
    semester: "Sem 5",
    section: "A",
    email: "",
  });

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    if (!form.id.trim() || !form.name.trim() || !form.email.trim()) return;

    if (editingId) {
      dispatch(updateStudent({ originalId: editingId, updated: form }));
      setEditingId(null);
    } else {
      dispatch(addStudent(form));
    }
    setForm({
      id: "",
      name: "",
      department: "CSE",
      semester: "Sem 5",
      section: "A",
      email: "",
    });
  };

  const handleStartEdit = (student) => {
    setEditingId(student.id);
    setForm({
      id: student.id,
      name: student.name,
      department: student.department,
      semester: student.semester,
      section: student.section,
      email: student.email,
    });
    setTab("students");
  };

  const handleMarkAllPresent = () => {
    const batch = classRoster.map((student) => ({
      date: filters.classDate,
      subject: filters.classSubject,
      semester: filters.classSemester,
      section: filters.classSection,
      studentId: student.id,
      status: "P",
    }));
    dispatch(saveAttendanceBatchAsync(batch));
  };

  const handleExportCsv = () => {
    const headers = [
      "Date",
      "Subject",
      "Semester",
      "Section",
      "Student ID",
      "Status",
    ];
    const rows = filteredLogs.map((r) => [
      r.date,
      r.subject,
      r.semester,
      r.section,
      r.studentId,
      r.status,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-report-${filters.reportMode}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const belowThresholdStudents = studentPercentages.filter(
    (s) => s.belowThreshold
  );

  return (
    <div className="app-wrap">
      <header className="panel top-bar">
        <div>
          <h1 className="title-grad">AttendFlow — Student Attendance System</h1>
          <p className="subtitle">
            Redux Toolkit · Multiple Slices · Memoized Reports · Threshold Alerts · CSV Export
          </p>
        </div>

        <nav style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button
            className={`btn ${tab === "attendance" ? "btn-primary" : ""}`}
            onClick={() => setTab("attendance")}
          >
            Mark Attendance
          </button>
          <button
            className={`btn ${tab === "students" ? "btn-primary" : ""}`}
            onClick={() => setTab("students")}
          >
            Students ({filteredStudents.length})
          </button>
          <button
            className={`btn ${tab === "reports" ? "btn-primary" : ""}`}
            onClick={() => setTab("reports")}
          >
            Reports & Analytics
          </button>
        </nav>
      </header>

      {(attendanceMeta.feedback || attendanceMeta.error || studentsMeta.error) && (
        <div
          className="panel"
          style={{
            marginBottom: 16,
            padding: "12px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span>
            {attendanceMeta.error || studentsMeta.error || attendanceMeta.feedback}
          </span>
          <button
            className="btn"
            onClick={() => {
              dispatch(clearAttendanceFeedback());
              dispatch(clearStudentError());
            }}
          >
            Dismiss
          </button>
        </div>
      )}

      <section className="kpi-grid">
        <div className="kpi-box">
          <div className="kpi-label">Total Students</div>
          <div className="kpi-value">{counts.totalStudents}</div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">Present (P)</div>
          <div className="kpi-value" style={{ color: "#4ade80" }}>
            {counts.present}
          </div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">Absent (A)</div>
          <div className="kpi-value" style={{ color: "#fb7185" }}>
            {counts.absent}
          </div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">Internship Placed (PL)</div>
          <div className="kpi-value" style={{ color: "#38bdf8" }}>
            {counts.placed}
          </div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">Official Engagement (E)</div>
          <div className="kpi-value" style={{ color: "#c084fc" }}>
            {counts.engagement}
          </div>
        </div>
      </section>

      {tab === "attendance" && (
        <section className="panel">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <input
                type="date"
                className="input"
                value={filters.classDate}
                onChange={(e) =>
                  dispatch(setClassContext({ classDate: e.target.value }))
                }
              />
              <select
                className="select"
                value={filters.classSubject}
                onChange={(e) =>
                  dispatch(setClassContext({ classSubject: e.target.value }))
                }
              >
                {SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
              <select
                className="select"
                value={filters.classSemester}
                onChange={(e) =>
                  dispatch(setClassContext({ classSemester: e.target.value }))
                }
              >
                <option value="Sem 3">Sem 3</option>
                <option value="Sem 5">Sem 5</option>
                <option value="Sem 7">Sem 7</option>
              </select>
              <select
                className="select"
                value={filters.classSection}
                onChange={(e) =>
                  dispatch(setClassContext({ classSection: e.target.value }))
                }
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
              </select>
            </div>

            <button
              className="btn btn-primary"
              disabled={attendanceMeta.saveStatus === "saving" || classRoster.length === 0}
              onClick={handleMarkAllPresent}
            >
              {attendanceMeta.saveStatus === "saving"
                ? "Saving..."
                : "Mark All Present (Batch Save)"}
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Dept</th>
                  <th>Semester / Sec</th>
                  <th>Current Status</th>
                  <th>Mark / Update</th>
                </tr>
              </thead>
              <tbody>
                {classRoster.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ color: "#94a3b8" }}>
                      No students registered for {filters.classSemester} — Section{" "}
                      {filters.classSection}. Add students in the Students tab.
                    </td>
                  </tr>
                ) : (
                  classRoster.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <strong>{student.id}</strong>
                      </td>
                      <td>{student.name}</td>
                      <td>{student.department}</td>
                      <td>
                        {student.semester} · {student.section}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            student.currentStatus === "A"
                              ? "badge-warn"
                              : "badge-ok"
                          }`}
                        >
                          {student.currentStatus}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {STATUS_OPTIONS.map((opt) => (
                            <button
                              key={opt.code}
                              className={`btn ${
                                student.currentStatus === opt.code
                                  ? "btn-primary"
                                  : ""
                              }`}
                              onClick={() =>
                                dispatch(
                                  upsertAttendanceRecord({
                                    date: filters.classDate,
                                    subject: filters.classSubject,
                                    semester: filters.classSemester,
                                    section: filters.classSection,
                                    studentId: student.id,
                                    status: opt.code,
                                  })
                                )
                              }
                            >
                              {opt.code}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "students" && (
        <section style={{ display: "grid", gap: 18 }}>
          <form
            className="panel"
            onSubmit={handleStudentSubmit}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: 10,
              alignItems: "end",
            }}
          >
            <label style={{ display: "grid", gap: 5, fontSize: "0.82rem" }}>
              Student ID
              <input
                type="text"
                className="input"
                placeholder="STU-105"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                required
              />
            </label>
            <label style={{ display: "grid", gap: 5, fontSize: "0.82rem" }}>
              Full Name
              <input
                type="text"
                className="input"
                placeholder="Student Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label style={{ display: "grid", gap: 5, fontSize: "0.82rem" }}>
              Department
              <select
                className="select"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              >
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="IT">IT</option>
                <option value="ME">ME</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 5, fontSize: "0.82rem" }}>
              Semester
              <select
                className="select"
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
              >
                <option value="Sem 3">Sem 3</option>
                <option value="Sem 5">Sem 5</option>
                <option value="Sem 7">Sem 7</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 5, fontSize: "0.82rem" }}>
              Section
              <select
                className="select"
                value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value })}
              >
                <option value="A">A</option>
                <option value="B">B</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 5, fontSize: "0.82rem" }}>
              Email
              <input
                type="email"
                className="input"
                placeholder="name@college.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                {editingId ? "Update" : "Add Student"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setEditingId(null);
                    setForm({
                      id: "",
                      name: "",
                      department: "CSE",
                      semester: "Sem 5",
                      section: "A",
                      email: "",
                    });
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="panel">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                marginBottom: 14,
              }}
            >
              <input
                type="search"
                className="input"
                placeholder="Search by ID or Name..."
                value={filters.studentSearch}
                onChange={(e) => dispatch(setStudentSearch(e.target.value))}
                style={{ minWidth: 220 }}
              />
              <select
                className="select"
                value={filters.departmentFilter}
                onChange={(e) => dispatch(setDepartmentFilter(e.target.value))}
              >
                <option value="ALL">All Departments</option>
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="IT">IT</option>
                <option value="ME">ME</option>
              </select>
              <select
                className="select"
                value={filters.semesterFilter}
                onChange={(e) => dispatch(setSemesterFilter(e.target.value))}
              >
                <option value="ALL">All Semesters</option>
                <option value="Sem 3">Sem 3</option>
                <option value="Sem 5">Sem 5</option>
                <option value="Sem 7">Sem 7</option>
              </select>
              <select
                className="select"
                value={filters.sectionFilter}
                onChange={(e) => dispatch(setSectionFilter(e.target.value))}
              >
                <option value="ALL">All Sections</option>
                <option value="A">Section A</option>
                <option value="B">Section B</option>
              </select>
              <button
                className="btn"
                onClick={() => dispatch(resetRosterFilters())}
              >
                Reset Filters
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Semester</th>
                    <th>Section</th>
                    <th>Email</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong>{s.id}</strong>
                      </td>
                      <td>{s.name}</td>
                      <td>{s.department}</td>
                      <td>{s.semester}</td>
                      <td>{s.section}</td>
                      <td>{s.email}</td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            className="btn"
                            onClick={() => handleStartEdit(s)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => dispatch(deleteStudent(s.id))}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {tab === "reports" && (
        <section style={{ display: "grid", gap: 18 }}>
          <div
            className="panel"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <select
                className="select"
                value={filters.reportMode}
                onChange={(e) => dispatch(setReportMode(e.target.value))}
              >
                <option value="daily">Daily Report</option>
                <option value="monthly">Monthly Report</option>
              </select>

              <select
                className="select"
                value={filters.reportStudentId}
                onChange={(e) =>
                  dispatch(setReportFilters({ reportStudentId: e.target.value }))
                }
              >
                <option value="ALL">All Students</option>
                {studentPercentages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.name}
                  </option>
                ))}
              </select>

              <select
                className="select"
                value={filters.reportSubject}
                onChange={(e) =>
                  dispatch(setReportFilters({ reportSubject: e.target.value }))
                }
              >
                <option value="ALL">All Subjects</option>
                {SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>

              <select
                className="select"
                value={filters.reportSemester}
                onChange={(e) =>
                  dispatch(setReportFilters({ reportSemester: e.target.value }))
                }
              >
                <option value="ALL">All Semesters</option>
                <option value="Sem 3">Sem 3</option>
                <option value="Sem 5">Sem 5</option>
                <option value="Sem 7">Sem 7</option>
              </select>

              <input
                type="date"
                className="input"
                value={filters.startDate}
                onChange={(e) =>
                  dispatch(setReportFilters({ startDate: e.target.value }))
                }
              />
              <input
                type="date"
                className="input"
                value={filters.endDate}
                onChange={(e) =>
                  dispatch(setReportFilters({ endDate: e.target.value }))
                }
              />

              <label style={{ fontSize: "0.84rem", display: "flex", alignItems: "center", gap: 6 }}>
                Min %:
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="input"
                  style={{ width: 72 }}
                  value={filters.thresholdPercent}
                  onChange={(e) => dispatch(setThresholdPercent(e.target.value))}
                />
              </label>

              <button
                className="btn"
                onClick={() => dispatch(resetReportFilters())}
              >
                Reset
              </button>
            </div>

            <button className="btn btn-primary" onClick={handleExportCsv}>
              Export CSV
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
              gap: 18,
            }}
          >
            <div className="panel">
              <h3 style={{ marginTop: 0 }}>
                Individual Attendance & Threshold ({filters.thresholdPercent}%)
              </h3>
              <p style={{ color: "#94a3b8", fontSize: "0.84rem" }}>
                Below threshold ({belowThresholdStudents.length}):{" "}
                {belowThresholdStudents.length === 0
                  ? "None"
                  : belowThresholdStudents
                      .map((s) => `${s.name} (${s.percentage}%)`)
                      .join(", ")}
              </p>

              {studentPercentages.map((stu) => (
                <div key={stu.id} className="chart-row">
                  <div style={{ width: 155, fontSize: "0.84rem" }}>
                    <strong>{stu.name}</strong>{" "}
                    <span className={stu.belowThreshold ? "badge badge-warn" : "badge badge-ok"}>
                      {stu.percentage}%
                    </span>
                  </div>
                  <div className="chart-track">
                    <div
                      className="chart-fill"
                      style={{ width: `${Math.min(100, stu.percentage)}%` }}
                    />
                  </div>
                  <span style={{ fontSize: "0.78rem", color: "#94a3b8" }}>
                    {stu.attendedClasses}/{stu.totalClasses}
                  </span>
                </div>
              ))}
            </div>

            <div className="panel">
              <h3 style={{ marginTop: 0 }}>
                {filters.reportMode === "monthly"
                  ? "Monthly Attendance Summary"
                  : "Daily Attendance Summary"}
              </h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Period</th>
                      <th>Attended</th>
                      <th>Absent</th>
                      <th>PL / E</th>
                      <th>%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summaries.byPeriod.map((row) => (
                      <tr key={row.key}>
                        <td>
                          <strong>{row.key}</strong>
                        </td>
                        <td>{row.attended}</td>
                        <td>{row.absent}</td>
                        <td>
                          {row.placed} / {row.engagement}
                        </td>
                        <td>{row.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h4 style={{ marginTop: 18, marginBottom: 8 }}>Summary by Subject</h4>
              {summaries.bySubject.map((sub) => (
                <div
                  key={sub.key}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.85rem",
                    padding: "4px 0",
                  }}
                >
                  <span>{sub.key}</span>
                  <strong>{sub.percentage}%</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <h3 style={{ marginTop: 0 }}>Filtered Attendance Entries ({filteredLogs.length})</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Student ID</th>
                    <th>Subject</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => (
                    <tr key={log.recordId}>
                      <td>{log.date}</td>
                      <td>
                        <strong>{log.studentId}</strong>
                      </td>
                      <td>{log.subject}</td>
                      <td>
                        <span className="badge badge-ok">{log.status}</span>
                      </td>
                      <td>
                        <button
                          className="btn btn-danger"
                          onClick={() =>
                            dispatch(deleteAttendanceRecord(log.recordId))
                          }
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
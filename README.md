# AttendFlow — Student Attendance Management System

A student attendance management web application built with **React**, **Vite**, and **Redux Toolkit**, featuring separate slices for students, attendance, and filters, duplicate-entry prevention, derived metrics and memoized selectors, configurable threshold alerts, daily/monthly reports, progress visualizers, CSV export, and Vitest unit tests.

**Live Demo:** https://student-attendance-management-syste-umber-sigma.vercel.app/  
**Repository:** https://github.com/nilimeshbasu/Student-Attendance-Management-System

---

## Features

- **Centralized Redux Toolkit Store (`configureStore`):** Separates `students`, `attendance`, and `filters` state with custom action-logging middleware and `localStorage` persistence.
- **Student Roster Management:** Add, edit, and delete student records (`ID`, `name`, `department`, `semester`, `section`, `email`), search by ID or name, and filter by department, semester, or section.
- **Class Attendance & Duplicate Prevention:** Select date, subject, semester, and section, mark or update statuses (`P` Present, `A` Absent, `PL` Internship Placed, `E` Official Engagement), batch-mark present, and prevent duplicate records for the same student, subject, and date.
- **Derived State, Threshold Alerts & Reports:** Computes live status counts, individual attendance percentages, configurable below-threshold alerts (default `45%`), subject/student/period summaries, daily and monthly reports, visual progress bars, and **CSV export**.
- **Async Thunks & Testing:** Uses `createAsyncThunk` + `extraReducers` for async workflows and **Vitest** to verify reducers, selectors, duplicate prevention, and threshold calculations.

---

## Tech Stack

- **Frontend:** React, Vite, JavaScript (ES6+)
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`), React Redux (`react-redux`)
- **Styling:** Custom CSS dark-gradient glassmorphism with responsive tables and progress bars
- **Testing:** Vitest
- **Deployment:** Vercel

---

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm

### Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/nilimeshbasu/Student-Attendance-Management-System.git](https://github.com/nilimeshbasu/Student-Attendance-Management-System.git)
   cd Student-Attendance-Management-System
# OrbitX Frontend – CDAC Learning Management Platform

Modern, responsive frontend application for the CDAC OrbitX Learning Management System built using React.js 19, Tailwind CSS, React Router DOM, Axios, React Icons, and Context API.

---

## Features

### 1. Public Pages
- **Home Page** (`/`): Educational platform introduction, CDAC feature highlights, stats counters, calls to action.
- **Login Page** (`/login`): Authentication with role detection, password visibility, and persistent session storage.
- **Registration Page** (`/register`): User account creation with role selector (`student` or `admin`).
- **About CDAC Page** (`/about`): Academic context, CDAC PG-DAC curriculum tracks, technical architectural overview.
- **Contact Page** (`/contact`): Inquiry form, CDAC Pune training center coordinates, and support lines.

### 2. Student Dashboard (`/student`)
1. **Overview Dashboard** (`/student`): Welcome message, active course & batch summary, upcoming assignment deadlines, recent study handouts, quick links, and timetable shortcuts.
2. **My Courses** (`/student/courses`): Enrolled batches, start/end dates, course codes, and full CDAC programs directory.
3. **Curriculum Modules** (`/student/modules`): Modules listed in sequential order (`module_order`), filterable by course.
4. **Learning Links** (`/student/learning-links`): Curated external video lectures, tutorials, and documentation links.
5. **Study Materials** (`/student/materials`): Downloadable/viewable handouts, PDFs, video links, and notes filterable by type and module.
6. **Assignments** (`/student/assignments`): Active lab tasks, due dates, and quick file submission modal.
7. **My Submissions** (`/student/submissions`): Submission history, status (`SUBMITTED`, `RESUBMITTED`), file links, and resubmission dialog.
8. **My Notes** (`/student/notes`): Personal revision notes and code snippet notebook with full CRUD and module linkage.
9. **Course Schedules** (`/student/schedule`): 6-month curriculum roadmaps and module timetables with high-resolution image preview modal.
10. **Student Profile** (`/student/profile`): Personal information management (mobile, DOB, address, GitHub, LinkedIn) and profile photo upload with preview.

### 3. Admin Dashboard (`/admin`)
1. **Admin Console** (`/admin`): System-wide analytics (courses, batches, modules, assignments, resources, student enrollments).
2. **Manage Courses** (`/admin/courses`): Add, view, edit, and delete courses (`course_name`, `course_code`).
3. **Manage Batches** (`/admin/batches`): Cohort management with course selection, start and end dates.
4. **Manage Modules** (`/admin/modules`): Curriculum syllabus sequencing and course module assignment.
5. **Manage Learning Resources** (`/admin/resources`): Upload and curate handouts, PDFs, and video links by module.
6. **Manage Assignments** (`/admin/assignments`): Publish lab assignments, reference files, and deadlines.
7. **Manage Schedules** (`/admin/schedules`): Upload 6-month roadmap and module schedule images with Multer file handling.
8. **Manage Students** (`/admin/students`): Enroll students into batches, change cohort memberships, and inspect student profile cards.

---

## Setup & Running Instructions

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
The application will launch at `http://localhost:5173`.

### 3. Build for Production
```bash
npm run build
npm run preview
```

---

## Technology Stack

- **Framework**: React.js 19 + Vite
- **Styling**: Tailwind CSS 3.4 (with custom Navy/Indigo theme & class-based Dark Mode)
- **Routing**: React Router DOM 7
- **HTTP Client**: Axios (with base URL `http://localhost:3000` and JWT Authorization header interceptors)
- **Icons**: React Icons (Heroicons & FontAwesome)
- **State Management**: React Context API (`AuthContext` for auth & roles, `ThemeContext` for dark mode)

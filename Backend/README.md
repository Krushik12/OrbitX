# OrbitX Backend

OrbitX Backend REST API built with Node.js, Express.js, MySQL (mysql2/promise), JWT, and Multer.

---

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MySQL](https://dev.mysql.com/) server running on port 3306

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory from `.env.example`:

```bash
cp .env.example .env
```

Configure your MySQL and JWT credentials inside `.env`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_PORT=3306
DB_NAME=admin
PORT=3000
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRY=1h
```

### 3. Database Setup

Ensure the `admin` database exists with the 12 required tables:

1. `user`
2. `courses`
3. `batches`
4. `student_profiles`
5. `student_batches`
6. `modules`
7. `resources`
8. `assignments`
9. `assignment_submissions`
10. `schedule_documents`
11. `learning_links`
12. `notes`

### 4. Start the Server

Development mode (with nodemon):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

---

## API Endpoints Overview

| Route | Router File | Description |
|---|---|---|
| `/` | `app.js` | Health check endpoint |
| `/api/auth` | `routes/authRouters.js` | User authentication (Register & Login) |
| `/api/learning-links` | `routes/homeRouter.js` | Module learning links management |
| `/courses` | `routes/courseRouter.js` | Course management |
| `/batches` | `routes/batchRouter.js` | Batch management |
| `/modules` | `routes/moduleRouter.js` | Course module management |
| `/student-batches` | `routes/studentBatchRouter.js` | Student enrollment and batch assignments |
| `/resources` | `routes/resourceRouter.js` | Module resource uploads and metadata |
| `/assignments` | `routes/assignmentRouter.js` | Assignment management |
| `/student-profiles` | `routes/studentProfileRouter.js` | Student profile details and photo uploads |
| `/submissions` | `routes/submissionRouter.js` | Assignment file submissions and resubmissions |
| `/schedules` | `routes/scheduleRouter.js` | Six-month and module schedule documents |
| `/notes` | `routes/notesRouter.js` | User notes management |
| `/uploads` | `uploads/` | Static file serving for uploaded photos and documents |

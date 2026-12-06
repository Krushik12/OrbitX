# OrbitX
A web-based academic resource and learning management platform for CDAC students.
# OrbitX – Academic Resource & Learning Management Platform

OrbitX is a web-based academic resource and learning management platform designed to help CDAC students access academic resources, manage assignments, track learning activities, and monitor their academic progress.

The platform provides separate dashboards for **Students and Administrators**, making academic resource management and student learning activities easier to organize.

## 🚀 Key Features

### 👨‍🎓 Student Module

- **Student Dashboard:** View course details, batch information, upcoming assignments, and recent study materials.
- **My Courses:** Access enrolled courses, batches, and course information.
- **Curriculum Modules:** Explore course modules in their defined sequence.
- **Learning Links:** Access curated video lectures, tutorials, and technical documentation.
- **Study Materials:** View and download PDFs, handouts, notes, and other learning resources.
- **Assignments:** View assignments, deadlines, and submit assignment files.
- **My Submissions:** Track submission history and resubmit assignments.
- **My Notes:** Create, update, view, and delete personal revision notes and code snippets.
- **Course Schedule:** Access curriculum roadmaps and module-wise timetables.
- **Student Profile:** Manage personal information and profile photographs.

### 🛠️ Admin Module

- **Admin Dashboard:** View system-wide statistics related to courses, batches, modules, assignments, resources, and student enrollments.
- **Course Management:** Add, update, view, and delete courses.
- **Batch Management:** Manage student batches and course assignments.
- **Module Management:** Organize curriculum modules and their sequence.
- **Learning Resource Management:** Upload and manage study materials, PDFs, and learning links.
- **Assignment Management:** Create assignments, upload reference files, and manage deadlines.
- **Schedule Management:** Upload curriculum roadmaps and module schedules.
- **Student Management:** Enroll students into batches and manage student information.

## 💻 Technology Stack

### Frontend
- React.js 19
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- React Context API
- React Icons

### Backend
- Node.js
- Express.js 5
- REST APIs
- JWT Authentication
- Bcrypt
- Multer

### Database
- MySQL
- MySQL2

## 🏗️ Project Structure

```text
OrbitX/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js (v18 or later recommended)
- npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/OrbitX.git
```

```bash
cd OrbitX
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend folder and configure your database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_PORT=3306
DB_NAME=admin
PORT=3000
JWT_SECRET=your_jwt_secret
JWT_EXPIRY=1h
```

Create the MySQL database named `admin` and configure the required database tables.

Start the backend server:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Start the React development server:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## 🗄️ Database Overview

The backend uses MySQL and includes the following 12 database tables:

1. user
2. courses
3. batches
4. student_profiles
5. student_batches
6. modules
7. resources
8. assignments
9. assignment_submissions
10. schedule_documents
11. learning_links
12. notes

## 🔐 Security

- JWT-based authentication.
- Password hashing using Bcrypt.
- Role-based access for students and administrators.
- Environment variables for sensitive configuration.
- File uploads handled using Multer.

## 🎯 Project Objective

The primary objective of OrbitX is to provide a centralized academic platform where CDAC students can access learning resources, manage assignments, organize study notes, view schedules, and manage their academic activities.

It also simplifies academic administration by providing tools to manage courses, batches, modules, students, and learning resources.

## 👥 Project Information

**Project Name:** OrbitX

**Project Type:** Web-Based Academic Resource and Learning Management Platform

**Target Users:** CDAC Students and Administrators

**Development:** Team Project

## 📌 Future Enhancements

- Advanced academic performance analytics.
- Automated assignment deadline notifications.
- Enhanced student progress tracking.
- Additional reporting and analytics features.

---

⭐ If you find this project interesting, feel free to explore the repository.

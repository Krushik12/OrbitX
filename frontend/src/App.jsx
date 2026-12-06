import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Layouts
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Public Pages
import HomePage from './pages/public/HomePage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';
import NotFoundPage from './pages/public/NotFoundPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import MyCourses from './pages/student/MyCourses';
import StudentModules from './pages/student/StudentModules';
import LearningLinks from './pages/student/LearningLinks';
import StudyMaterials from './pages/student/StudyMaterials';
import StudentAssignments from './pages/student/StudentAssignments';
import MySubmissions from './pages/student/MySubmissions';
import MyNotes from './pages/student/MyNotes';
import CourseSchedule from './pages/student/CourseSchedule';
import StudentProfile from './pages/student/StudentProfile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageCourses from './pages/admin/ManageCourses';
import ManageBatches from './pages/admin/ManageBatches';
import ManageModules from './pages/admin/ManageModules';
import ManageResources from './pages/admin/ManageResources';
import ManageAssignments from './pages/admin/ManageAssignments';
import ManageSchedules from './pages/admin/ManageSchedules';
import ManageStudents from './pages/admin/ManageStudents';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Pages */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Student Protected Routes */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student', 'admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="courses" element={<MyCourses />} />
              <Route path="modules" element={<StudentModules />} />
              <Route path="learning-links" element={<LearningLinks />} />
              <Route path="materials" element={<StudyMaterials />} />
              <Route path="assignments" element={<StudentAssignments />} />
              <Route path="submissions" element={<MySubmissions />} />
              <Route path="notes" element={<MyNotes />} />
              <Route path="schedule" element={<CourseSchedule />} />
              <Route path="profile" element={<StudentProfile />} />
            </Route>

            {/* Admin Protected Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="courses" element={<ManageCourses />} />
              <Route path="batches" element={<ManageBatches />} />
              <Route path="modules" element={<ManageModules />} />
              <Route path="resources" element={<ManageResources />} />
              <Route path="assignments" element={<ManageAssignments />} />
              <Route path="schedules" element={<ManageSchedules />} />
              <Route path="students" element={<ManageStudents />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

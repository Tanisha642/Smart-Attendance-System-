/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/App.jsx */
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AttendanceProvider, useAttendance } from './context/AttendanceContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import StudentRegistration from './pages/StudentRegistration';
import AttendanceMarking from './pages/AttendanceMarking';
import AttendanceHistory from './pages/AttendanceHistory';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Login from './pages/Login';
import ManageStudents from './pages/ManageStudents';
import ManualAttendance from './pages/ManualAttendance';

// Protected Wrapper Component - Forces redirect to login if unauthenticated
const ProtectedRoute = ({ children }) => {
  const { user } = useAttendance();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Layout>{children}</Layout>;
};

// Public Only Route - Redirects to dashboard if already authenticated
const PublicRoute = ({ children }) => {
  const { user } = useAttendance();
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

const AppRoutes = () => {
  const { user } = useAttendance();

  return (
    <Routes>
      {/* Default landing page route - redirects directly to login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public Routes (Operator Sign-In) */}
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />

      {/* Protected Administration Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/attendance" element={
        <ProtectedRoute>
          <AttendanceMarking />
        </ProtectedRoute>
      } />

      <Route path="/register" element={
        <ProtectedRoute>
          <StudentRegistration />
        </ProtectedRoute>
      } />

      <Route path="/students" element={
        <ProtectedRoute>
          <ManageStudents />
        </ProtectedRoute>
      } />

      <Route path="/manual-attendance" element={
        <ProtectedRoute>
          <ManualAttendance />
        </ProtectedRoute>
      } />

      <Route path="/history" element={
        <ProtectedRoute>
          <AttendanceHistory />
        </ProtectedRoute>
      } />

      <Route path="/reports" element={
        <ProtectedRoute>
          <Reports />
        </ProtectedRoute>
      } />

      <Route path="/settings" element={
        <ProtectedRoute>
          <Settings />
        </ProtectedRoute>
      } />

      {/* Catch-all Fallback redirects based on authentication */}
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AttendanceProvider>
        <AppRoutes />
      </AttendanceProvider>
    </Router>
  );
}

export default App;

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

// Helper component to separate layout logic based on authentication status
const AppRoutes = () => {
  const { user } = useAttendance();

  // If user is not logged in, force them to the Login page
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // If logged in, warp all pages inside the Sidebar + Header Layout shell
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/attendance" element={<AttendanceMarking />} />
        <Route path="/register" element={<StudentRegistration />} />
        <Route path="/history" element={<AttendanceHistory />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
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

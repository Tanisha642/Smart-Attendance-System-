/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/context/AttendanceContext.jsx */
import React, { createContext, useContext, useState, useEffect } from 'react';

const AttendanceContext = createContext();

export const AttendanceProvider = ({ children }) => {
  const [students, setStudents] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const [token, setToken] = useState(() => {
    return localStorage.getItem('ai_token') || '';
  });

  const [user, setUser] = useState(() => {
    const local = localStorage.getItem('ai_user');
    return local ? JSON.parse(local) : null;
  });

  const [settings, setSettings] = useState(() => {
    const local = localStorage.getItem('ai_settings');
    return local ? JSON.parse(local) : {
      cameraSource: 'front',
      confidenceThreshold: 85,
      soundNotifications: true,
      darkMode: true,
    };
  });

  // Fetch initial student list
  const fetchStudents = async (authToken) => {
    try {
      const res = await fetch('http://localhost:5000/api/students', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (data.success) {
        // Map _id to id for frontend UI compatibility
        setStudents(data.data.map(s => ({ ...s, id: s._id })));
      }
    } catch (err) {
      console.error('Fetch students failed:', err.message);
    }
  };

  // Fetch initial attendance logs
  const fetchLogs = async (authToken) => {
    try {
      const res = await fetch('http://localhost:5000/api/attendance', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (data.success) {
        // Map fields for UI compatibility
        setLogs(data.data.map(l => ({ 
          ...l, 
          id: l._id, 
          studentId: l.student ? (typeof l.student === 'object' ? l.student._id : l.student) : '' 
        })));
      }
    } catch (err) {
      console.error('Fetch logs failed:', err.message);
    }
  };

  // Load database records on session change
  useEffect(() => {
    if (token) {
      fetchStudents(token);
      fetchLogs(token);
    }
  }, [token]);

  // Sync settings preferences to localStorage
  useEffect(() => {
    localStorage.setItem('ai_settings', JSON.stringify(settings));
    // Apply dark mode class to HTML body
    if (settings.darkMode) {
      document.documentElement.classList.add('dark-theme');
    } else {
      document.documentElement.classList.remove('dark-theme');
    }
  }, [settings]);

  // Auth Operations
  const login = async (username, password) => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      const data = await res.json();
      setLoading(false);

      if (data.success) {
        setUser(data.data);
        setToken(data.data.token);
        localStorage.setItem('ai_token', data.data.token);
        localStorage.setItem('ai_user', JSON.stringify(data.data));
        return { success: true };
      } else {
        return { success: false, message: data.message || 'Invalid credentials' };
      }
    } catch (err) {
      setLoading(false);
      console.error('Server connection error:', err);
      return { success: false, message: 'Unable to connect to the authentication server.' };
    }
  };

  const logout = () => {
    setUser(null);
    setToken('');
    setStudents([]);
    setLogs([]);
    localStorage.removeItem('ai_token');
    localStorage.removeItem('ai_user');
  };

  // Student Operations
  const registerStudent = async (newStudent) => {
    try {
      const res = await fetch('http://localhost:5000/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newStudent)
      });
      const data = await res.json();
      if (data.success) {
        const student = { ...data.data, id: data.data._id };
        setStudents(prev => [student, ...prev]);
        return student;
      } else {
        alert(`Registration failed: ${data.message}`);
        return null;
      }
    } catch (err) {
      console.error('Network error registering student:', err);
      alert('Unable to connect to the registration server.');
      return null;
    }
  };

  // Attendance Operations
  const markAttendance = async (studentId, status = 'Present') => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const timeIn = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      const res = await fetch('http://localhost:5000/api/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ studentId, status, date: today, timeIn })
      });
      
      const data = await res.json();
      if (data.success) {
        const newLog = {
          ...data.data,
          id: data.data._id,
          studentId: data.data.student ? (typeof data.data.student === 'object' ? data.data.student._id : data.data.student) : studentId
        };
        setLogs(prev => [newLog, ...prev]);
        return { success: true, log: newLog };
      } else {
        return { success: false, message: data.message };
      }
    } catch (err) {
      console.error('Network error marking attendance:', err);
      return { success: false, message: 'Server connection lost. Attendance not saved.' };
    }
  };

  const updateSettings = (updatedSettings) => {
    setSettings(prev => ({ ...prev, ...updatedSettings }));
  };

  return (
    <AttendanceContext.Provider
      value={{
        students,
        logs,
        user,
        settings,
        loading,
        login,
        logout,
        registerStudent,
        markAttendance,
        updateSettings
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error('useAttendance must be used within an AttendanceProvider');
  }
  return context;
};

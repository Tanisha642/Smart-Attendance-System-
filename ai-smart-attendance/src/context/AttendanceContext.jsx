/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/context/AttendanceContext.jsx */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, studentService, attendanceService, getErrorMessage } from '../services/api';

const AttendanceContext = createContext();

export const AttendanceProvider = ({ children }) => {
  const [students, setStudents] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [token, setToken] = useState('');

  const [user, setUser] = useState(null);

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
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.getStudents();
      if (data.success) {
        // Map _id to id for frontend UI compatibility
        setStudents(data.data.map(s => ({ ...s, id: s._id })));
      }
    } catch (err) {
      const errMsg = getErrorMessage(err);
      console.error('Fetch students failed:', errMsg);
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // Fetch initial attendance logs
  const fetchLogs = async (authToken) => {
    setLoading(true);
    setError(null);
    try {
      const data = await attendanceService.getLogs();
      if (data.success) {
        // Map fields for UI compatibility
        setLogs(data.data.map(l => ({ 
          ...l, 
          id: l._id, 
          studentId: l.student ? (typeof l.student === 'object' ? l.student._id : l.student) : '' 
        })));
      }
    } catch (err) {
      const errMsg = getErrorMessage(err);
      console.error('Fetch logs failed:', errMsg);
      setError(errMsg);
    } finally {
      setLoading(false);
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
    setError(null);
    try {
      const data = await authService.login(username, password);
      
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
      const errMsg = getErrorMessage(err);
      console.error('Server connection error:', errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken('');
    setStudents([]);
    setLogs([]);
    setError(null);
    localStorage.removeItem('ai_token');
    localStorage.removeItem('ai_user');
  };

  // Student Operations
  const registerStudent = async (newStudent) => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.registerStudent(newStudent);
      if (data.success) {
        const student = { ...data.data, id: data.data._id };
        setStudents(prev => [student, ...prev]);
        return student;
      } else {
        setError(data.message);
        return null;
      }
    } catch (err) {
      const errMsg = getErrorMessage(err);
      console.error('Error registering student:', errMsg);
      setError(errMsg);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateStudent = async (id, studentData) => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.updateStudent(id, studentData);
      if (data.success) {
        const student = { ...data.data, id: data.data._id };
        setStudents(prev => prev.map(s => s.id === id ? student : s));
        await fetchStudents(token);
        await fetchLogs(token);
        return { success: true, data: student };
      } else {
        setError(data.message);
        return { success: false, message: data.message };
      }
    } catch (err) {
      const errMsg = getErrorMessage(err);
      console.error('Error updating student:', errMsg);
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  const deleteStudent = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.deleteStudent(id);
      if (data.success) {
        setStudents(prev => prev.filter(s => s.id !== id));
        setLogs(prev => prev.filter(l => l.studentId !== id));
        await fetchStudents(token);
        await fetchLogs(token);
        return { success: true };
      } else {
        setError(data.message);
        return { success: false, message: data.message };
      }
    } catch (err) {
      const errMsg = getErrorMessage(err);
      console.error('Error deleting student:', errMsg);
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  // Attendance Operations
  const markAttendance = async (studentId, status = 'Present') => {
    setError(null);
    try {
      const today = new Date().toISOString().split('T')[0];
      const timeIn = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      const data = await attendanceService.markAttendance(studentId, status, today, timeIn);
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
      const errMsg = getErrorMessage(err);
      console.error('Error marking attendance:', errMsg);
      return { success: false, message: errMsg };
    }
  };

  const markAttendanceBulk = async (records, date) => {
    setError(null);
    setLoading(true);
    try {
      const data = await attendanceService.markAttendanceBulk(records, date);
      if (data.success) {
        await fetchLogs(token);
        return { success: true };
      } else {
        return { success: false, message: data.message };
      }
    } catch (err) {
      const errMsg = getErrorMessage(err);
      console.error('Error bulk marking attendance:', errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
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
        error,
        setError,
        login,
        logout,
        registerStudent,
        updateStudent,
        deleteStudent,
        markAttendance,
        markAttendanceBulk,
        updateSettings,
        refetchLogs: () => fetchLogs(token),
        refetchStudents: () => fetchStudents(token)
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

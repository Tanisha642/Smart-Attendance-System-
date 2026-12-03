/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/pages/ManualAttendance.jsx */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAttendance } from '../context/AttendanceContext';
import { DEPARTMENTS, SEMESTERS } from '../data/mockData';
import Avatar from '../components/Avatar';
import { 
  Search, 
  Check, 
  X, 
  AlertTriangle, 
  Save, 
  Users, 
  UserCheck, 
  UserX, 
  Percent, 
  ClipboardCheck, 
  Camera, 
  RotateCcw,
  Calendar,
  BookOpen
} from 'lucide-react';
import styles from './ManualAttendance.module.css';

const ManualAttendance = () => {
  const { students, logs, markAttendanceBulk, loading } = useAttendance();
  const navigate = useNavigate();

  const getTodayStr = () => new Date().toISOString().split('T')[0];

  // States
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedSem, setSelectedSem] = useState('');
  
  // Local state to store marked attendance status: { [studentId]: 'Present' | 'Absent' }
  const [attendanceState, setAttendanceState] = useState({});
  
  // Modal & Notification States
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [validationWarning, setValidationWarning] = useState('');

  // Sync attendance state from database logs when date changes
  useEffect(() => {
    const initialState = {};
    students.forEach(student => {
      // Find log for this student and selected date
      const log = logs.find(l => l.studentId === student.id && l.date === selectedDate);
      if (log) {
        initialState[student.id] = (log.status === 'Late' || log.status === 'Present') ? 'Present' : 'Absent';
      }
    });
    setAttendanceState(initialState);
    setValidationWarning('');
    setSuccessMessage('');
    setErrorMessage('');
  }, [selectedDate, students, logs]);

  // Search/Filter logic for table rendering
  const filteredStudents = students.filter(student => {
    const nameMatch = student.name.toLowerCase().includes(searchTerm.toLowerCase());
    const rollMatch = student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const searchMatch = nameMatch || rollMatch;
    
    const deptMatch = !selectedDept || student.department === selectedDept;
    const semMatch = !selectedSem || student.semester === selectedSem;
    
    return searchMatch && deptMatch && semMatch;
  });

  // Calculate live statistics from current attendanceState
  const calculateStats = () => {
    const total = filteredStudents.length;
    let present = 0;
    let absent = 0;

    filteredStudents.forEach(student => {
      const status = attendanceState[student.id];
      if (status === 'Present') {
        present++;
      } else if (status === 'Absent') {
        absent++;
      }
    });

    const unmarked = total - (present + absent);
    const rate = present + absent > 0 ? Math.round((present / (present + absent)) * 100) : 0;

    return { total, present, absent, unmarked, rate };
  };

  const stats = calculateStats();

  // Mark status for a student
  const handleMarkStatus = (studentId, status) => {
    setAttendanceState(prev => ({
      ...prev,
      [studentId]: status
    }));
    setValidationWarning('');
  };

  // Quick actions
  const handleMarkAllPresent = () => {
    const newState = { ...attendanceState };
    filteredStudents.forEach(student => {
      newState[student.id] = 'Present';
    });
    setAttendanceState(newState);
    setValidationWarning('');
  };

  const handleMarkAllAbsent = () => {
    const newState = { ...attendanceState };
    filteredStudents.forEach(student => {
      newState[student.id] = 'Absent';
    });
    setAttendanceState(newState);
    setValidationWarning('');
  };

  const handleResetAttendance = () => {
    const newState = { ...attendanceState };
    filteredStudents.forEach(student => {
      delete newState[student.id];
    });
    setAttendanceState(newState);
    setValidationWarning('');
  };

  // Trigger Save with Validation
  const handlePreSave = () => {
    setErrorMessage('');
    setSuccessMessage('');
    setValidationWarning('');

    if (filteredStudents.length === 0) {
      setErrorMessage('No students found to mark attendance.');
      return;
    }

    // Check if any visible student is unmarked
    const unmarkedStudents = filteredStudents.filter(student => !attendanceState[student.id]);
    if (unmarkedStudents.length > 0) {
      setValidationWarning(`Warning: ${unmarkedStudents.length} student(s) have not been marked. Please mark them as Present or Absent before saving.`);
      return;
    }

    setIsConfirmOpen(true);
  };

  // Save changes to Database
  const handleSaveConfirmed = async () => {
    setIsConfirmOpen(false);
    setErrorMessage('');
    setSuccessMessage('');

    // Prepare records array
    const records = filteredStudents.map(student => ({
      studentId: student.id,
      status: attendanceState[student.id],
      timeIn: attendanceState[student.id] === 'Present' 
        ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : '—'
    }));

    const result = await markAttendanceBulk(records, selectedDate);
    if (result.success) {
      setSuccessMessage(`Manual attendance for ${selectedDate} has been saved successfully.`);
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } else {
      setErrorMessage(result.message || 'Error occurred while saving attendance records.');
    }
  };

  return (
    <div className={styles.container}>
      {/* Mode Toggle Bar */}
      <div className={styles.modeToggleRow}>
        <button 
          className={`${styles.toggleBtn} ${styles.toggleInactive}`}
          onClick={() => navigate('/attendance')}
        >
          <Camera size={18} />
          <span>Face Recognition Attendance</span>
        </button>
        <button 
          className={`${styles.toggleBtn} ${styles.toggleActive}`}
          disabled
        >
          <ClipboardCheck size={18} />
          <span>Manual Attendance Mode</span>
        </button>
      </div>

      {/* Summary Cards Row */}
      <div className={styles.summaryGrid}>
        <div className={`glass-panel ${styles.summaryCard}`}>
          <div className={`${styles.iconWrapper} ${styles.blue}`}>
            <Users size={22} />
          </div>
          <div className={styles.cardInfo}>
            <span className={styles.cardLabel}>Filtered Students</span>
            <span className={styles.cardValue}>{stats.total}</span>
          </div>
        </div>

        <div className={`glass-panel ${styles.summaryCard}`}>
          <div className={`${styles.iconWrapper} ${styles.green}`}>
            <UserCheck size={22} />
          </div>
          <div className={styles.cardInfo}>
            <span className={styles.cardLabel}>Marked Present</span>
            <span className={styles.cardValue} style={{ color: 'var(--accent-green)' }}>
              {stats.present}
            </span>
          </div>
        </div>

        <div className={`glass-panel ${styles.summaryCard}`}>
          <div className={`${styles.iconWrapper} ${styles.red}`}>
            <UserX size={22} />
          </div>
          <div className={styles.cardInfo}>
            <span className={styles.cardLabel}>Marked Absent</span>
            <span className={styles.cardValue} style={{ color: 'var(--accent-red)' }}>
              {stats.absent}
            </span>
          </div>
        </div>

        <div className={`glass-panel ${styles.summaryCard}`}>
          <div className={`${styles.iconWrapper} ${styles.orange}`}>
            <Percent size={22} />
          </div>
          <div className={styles.cardInfo}>
            <span className={styles.cardLabel}>Attendance Rate</span>
            <span className={styles.cardValue} style={{ color: 'var(--accent-orange)' }}>
              {stats.rate}%
            </span>
          </div>
        </div>
      </div>

      {/* Search, Filter, Date, and Save Panel */}
      <div className={`glass-panel ${styles.controlPanel}`}>
        <div className={styles.filterControls}>
          <div className={styles.searchWrapper}>
            <Search className={styles.searchIcon} size={18} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search by student name or roll number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className={styles.selectWrapper}>
            <BookOpen className={styles.filterSelectIcon} size={16} />
            <select
              className={styles.select}
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div className={styles.selectWrapper}>
            <Calendar className={styles.filterSelectIcon} size={16} />
            <select
              className={styles.select}
              value={selectedSem}
              onChange={(e) => setSelectedSem(e.target.value)}
            >
              <option value="">All Semesters</option>
              {SEMESTERS.map(sem => (
                <option key={sem} value={sem}>{sem}</option>
              ))}
            </select>
          </div>

          <div className={styles.datePickerWrapper}>
            <input
              type="date"
              className={styles.dateInput}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              title="Attendance Date"
            />
          </div>
        </div>

        {/* Action Button Row */}
        <div className={styles.actionsBar}>
          <div className={styles.quickActions}>
            <button className={`${styles.btn} ${styles.btnLight}`} onClick={handleMarkAllPresent}>
              <UserCheck size={16} />
              <span>Mark All Present</span>
            </button>
            <button className={`${styles.btn} ${styles.btnLight}`} onClick={handleMarkAllAbsent}>
              <UserX size={16} />
              <span>Mark All Absent</span>
            </button>
            <button className={`${styles.btn} ${styles.btnLight}`} onClick={handleResetAttendance}>
              <RotateCcw size={16} />
              <span>Reset</span>
            </button>
          </div>

          <button 
            className={`${styles.btn} ${styles.btnPrimary}`} 
            onClick={handlePreSave}
            disabled={loading}
          >
            <Save size={16} />
            <span>{loading ? 'Saving...' : 'Save Attendance'}</span>
          </button>
        </div>
      </div>

      {/* Notifications and Alerts */}
      {validationWarning && (
        <div className={`${styles.alert} ${styles.alertWarning}`}>
          <AlertTriangle size={16} style={{ marginRight: 8, flexShrink: 0 }} />
          <span>{validationWarning}</span>
        </div>
      )}

      {successMessage && (
        <div className={`${styles.alert} ${styles.alertSuccess}`}>
          <Check size={16} style={{ marginRight: 8, flexShrink: 0 }} />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className={`${styles.alert} ${styles.alertError}`}>
          <AlertTriangle size={16} style={{ marginRight: 8, flexShrink: 0 }} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Table Panel */}
      <div className={`glass-panel ${styles.tableCard}`}>
        <div className={styles.tableHeader}>
          <span className={styles.countText}>
            Showing {filteredStudents.length} of {students.length} Registered Students
          </span>
          {stats.unmarked > 0 && (
            <span className={styles.unmarkedBadge}>
              {stats.unmarked} Students Pending Mark
            </span>
          )}
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Student Profile</th>
                <th>Roll Number</th>
                <th>Department</th>
                <th>Semester</th>
                <th style={{ textAlign: 'center', width: '240px' }}>Mark Attendance</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => {
                  const markedStatus = attendanceState[student.id];
                  return (
                    <tr key={student.id}>
                      <td>
                        <div className={styles.studentCell}>
                          <Avatar name={student.name} photoUrl={student.photoUrl} size="sm" />
                          <span className={styles.studentName}>{student.name}</span>
                        </div>
                      </td>
                      <td className={styles.monoCell}>{student.rollNumber}</td>
                      <td>{student.department}</td>
                      <td>{student.semester}</td>
                      <td>
                        <div className={styles.toggleGroup}>
                          <button
                            className={`${styles.toggleOption} ${styles.togglePresent} ${
                              markedStatus === 'Present' ? styles.activePresent : ''
                            }`}
                            onClick={() => handleMarkStatus(student.id, 'Present')}
                            title="Mark Present"
                          >
                            <Check size={14} />
                            <span>Present</span>
                          </button>
                          <button
                            className={`${styles.toggleOption} ${styles.toggleAbsent} ${
                              markedStatus === 'Absent' ? styles.activeAbsent : ''
                            }`}
                            onClick={() => handleMarkStatus(student.id, 'Absent')}
                            title="Mark Absent"
                          >
                            <X size={14} />
                            <span>Absent</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" className={styles.emptyRow}>
                    <AlertTriangle size={24} />
                    <span>No students found matching current filters.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Dialog Overlay */}
      {isConfirmOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsConfirmOpen(false)}>
          <div className={`glass-panel ${styles.modalCard}`} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Confirm Attendance Submission</h3>
              <p className={styles.modalSubtitle}>Please review the summary before writing to database.</p>
            </div>

            <div className={styles.confirmStatsCard}>
              <div className={styles.confirmStatItem}>
                <span className={styles.confirmStatLabel}>Target Date:</span>
                <strong className={styles.confirmStatVal}>{selectedDate}</strong>
              </div>
              <div className={styles.confirmStatItem}>
                <span className={styles.confirmStatLabel}>Total Marked Present:</span>
                <strong className={styles.confirmStatVal} style={{ color: 'var(--accent-green)' }}>
                  {stats.present}
                </strong>
              </div>
              <div className={styles.confirmStatItem}>
                <span className={styles.confirmStatLabel}>Total Marked Absent:</span>
                <strong className={styles.confirmStatVal} style={{ color: 'var(--accent-red)' }}>
                  {stats.absent}
                </strong>
              </div>
              <div className={styles.confirmStatItem}>
                <span className={styles.confirmStatLabel}>Estimated Rate:</span>
                <strong className={styles.confirmStatVal} style={{ color: 'var(--accent-orange)' }}>
                  {stats.rate}%
                </strong>
              </div>
            </div>

            <p className={styles.confirmDesc}>
              Saving will overwrite any existing records for these {stats.total} student(s) on {selectedDate}. Do you want to proceed?
            </p>

            <div className={styles.modalFooter}>
              <button 
                className={styles.btnSecondary} 
                onClick={() => setIsConfirmOpen(false)}
              >
                Cancel
              </button>
              <button 
                className={styles.btnPrimary}
                onClick={handleSaveConfirmed}
                disabled={loading}
              >
                Confirm & Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManualAttendance;

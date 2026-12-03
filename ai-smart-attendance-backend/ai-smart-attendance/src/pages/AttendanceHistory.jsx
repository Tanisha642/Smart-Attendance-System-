/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/pages/AttendanceHistory.jsx */
import React, { useState } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { DEPARTMENTS, SEMESTERS } from '../data/mockData';
import Avatar from '../components/Avatar';
import { Search, RotateCcw, Calendar, EyeOff } from 'lucide-react';
import styles from './AttendanceHistory.module.css';

const AttendanceHistory = () => {
  const { students, logs } = useAttendance();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedSem, setSelectedSem] = useState('');
  const [selectedDate, setSelectedDate] = useState('');

  // Reset all filters
  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedDept('');
    setSelectedSem('');
    setSelectedDate('');
  };

  // Compile final records based on filters
  const getFilteredRecords = () => {
    let records = [];

    if (selectedDate) {
      // DATE MODE: Show state of ALL registered students for the selected day
      records = students.map(student => {
        // Find if check-in log exists for this student on the selected date
        const log = logs.find(l => l.studentId === student.id && l.date === selectedDate);
        return {
          id: log ? log.id : `abs_${student.id}_${selectedDate}`,
          student,
          date: selectedDate,
          timeIn: log ? log.timeIn : '—',
          status: log ? log.status : 'Absent'
        };
      });
    } else {
      // LOGS MODE: Show historical log records chronologically
      records = logs.map(log => {
        const student = students.find(s => s.id === log.studentId);
        return {
          ...log,
          student
        };
      }).filter(r => r.student); // Exclude logs of deleted students
    }

    // Apply Search Term (Name / Roll Number)
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      records = records.filter(r => 
        r.student.name.toLowerCase().includes(term) ||
        r.student.rollNumber.toLowerCase().includes(term)
      );
    }

    // Apply Department Filter
    if (selectedDept) {
      records = records.filter(r => r.student.department === selectedDept);
    }

    // Apply Semester Filter
    if (selectedSem) {
      records = records.filter(r => r.student.semester === selectedSem);
    }

    // Sort: newest first
    // In Date Mode, sort by name or status. In Log Mode, sort by date/ID.
    return records.sort((a, b) => {
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      // Same date, sort by time if available
      return b.id.localeCompare(a.id);
    });
  };

  const filteredRecords = getFilteredRecords();

  return (
    <div className={styles.container}>
      {/* Filtering Control Bar */}
      <div className={`glass-panel ${styles.filtersPanel}`}>
        {/* Text Search */}
        <div className={styles.searchWrapper}>
          <Search size={18} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by student name or roll number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Date Filter */}
        <input
          type="date"
          className={styles.dateInput}
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          title="Filter by Date"
        />

        {/* Department Filter */}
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

        {/* Semester Filter */}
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

        {/* Reset Button */}
        {(searchTerm || selectedDept || selectedSem || selectedDate) && (
          <button className={styles.resetBtn} onClick={handleResetFilters} title="Clear Filters">
            <RotateCcw size={16} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Database Table view */}
      <div className={`glass-panel ${styles.tableCard}`}>
        <div className={styles.tableHeader}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 600 }}>Attendance Database</h2>
          <span className={styles.resultsCount}>
            Showing {filteredRecords.length} records {selectedDate ? `for ${selectedDate}` : '(all time)'}
          </span>
        </div>

        <div className={styles.tableWrapper}>
          {filteredRecords.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student Info</th>
                  <th>Roll Number</th>
                  <th>Department</th>
                  <th>Semester</th>
                  <th>Date</th>
                  <th>Time In</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((rec) => (
                  <tr key={rec.id}>
                    <td>
                      <div className={styles.studentCell}>
                        <Avatar 
                          name={rec.student.name} 
                          photoUrl={rec.student.photoUrl} 
                          size="sm" 
                        />
                        <span className={styles.studentName}>{rec.student.name}</span>
                      </div>
                    </td>
                    <td>{rec.student.rollNumber}</td>
                    <td>{rec.student.department}</td>
                    <td>{rec.student.semester}</td>
                    <td>{rec.date}</td>
                    <td style={{ fontFamily: 'monospace' }}>{rec.timeIn}</td>
                    <td>
                      <span className={`${styles.badge} ${
                        rec.status === 'Present' 
                          ? styles.presentBadge 
                          : rec.status === 'Late' 
                          ? styles.lateBadge 
                          : styles.absentBadge
                      }`}>
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className={styles.emptyState}>
              <EyeOff size={44} style={{ color: 'var(--text-muted)' }} />
              <h3 style={{ color: 'var(--text-white)' }}>No Logs Found</h3>
              <p style={{ fontSize: '0.85rem' }}>
                We couldn't find any check-in logs matching the current criteria. 
                Try modifying search parameters or date filters.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendanceHistory;

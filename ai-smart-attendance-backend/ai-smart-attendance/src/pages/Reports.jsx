/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/pages/Reports.jsx */
import React, { useState } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { DEPARTMENTS } from '../data/mockData';
import Avatar from '../components/Avatar';
import { FileSpreadsheet, Download, AlertTriangle, Award, Calendar } from 'lucide-react';
import styles from './Reports.module.css';

const Reports = () => {
  const { students, logs } = useAttendance();
  const [downloading, setDownloading] = useState(false);

  // Get unique dates in logs
  const uniqueDates = [...new Set(logs.map(l => l.date))];
  const totalSessions = uniqueDates.length;

  // 1. Calculate General metrics
  const totalLogsCount = logs.filter(l => l.status === 'Present' || l.status === 'Late').length;
  const potentialSlots = students.length * totalSessions;
  const overallAttendanceRate = potentialSlots > 0 
    ? Math.round((totalLogsCount / potentialSlots) * 100) 
    : 0;

  // 2. Department-wise Summary
  const getDepartmentStats = () => {
    return DEPARTMENTS.map(dept => {
      const deptStudents = students.filter(s => s.department === dept);
      const studentCount = deptStudents.length;

      if (studentCount === 0) {
        return { department: dept, studentCount: 0, presentCount: 0, totalSlots: 0, rate: 0 };
      }

      // Find all check-ins for students of this department
      const deptStudentIds = deptStudents.map(s => s.id);
      const deptLogs = logs.filter(l => 
        deptStudentIds.includes(l.studentId) && 
        (l.status === 'Present' || l.status === 'Late')
      );

      const presentCount = deptLogs.length;
      const totalSlots = studentCount * totalSessions;
      const rate = totalSlots > 0 ? Math.round((presentCount / totalSlots) * 100) : 0;

      return {
        department: dept,
        studentCount,
        presentCount,
        totalSlots,
        rate
      };
    }).filter(d => d.studentCount > 0); // Only departments with students
  };

  const departmentStats = getDepartmentStats();

  // Find top department
  const topDept = departmentStats.length > 0 
    ? [...departmentStats].sort((a, b) => b.rate - a.rate)[0] 
    : null;

  // 3. Defaulter list (Students with < 75% attendance)
  const getDefaulters = () => {
    if (totalSessions === 0) return [];
    
    return students.map(student => {
      const studentLogs = logs.filter(l => 
        l.studentId === student.id && 
        (l.status === 'Present' || l.status === 'Late')
      );
      const rate = Math.round((studentLogs.length / totalSessions) * 100);
      return {
        ...student,
        rate
      };
    }).filter(s => s.rate < 75)
      .sort((a, b) => a.rate - b.rate);
  };

  const defaulterList = getDefaulters();

  // 4. Download Excel (CSV) Report
  const handleDownloadCSV = () => {
    setDownloading(true);

    setTimeout(() => {
      let csvContent = "\uFEFF"; // Byte Order Mark for Excel encoding compatibility
      csvContent += "Date,Roll Number,Name,Department,Semester,Time In,Status\r\n";

      // Compile rows sorted by date (newest first)
      const sortedLogs = [...logs].sort((a, b) => b.date.localeCompare(a.date));
      
      sortedLogs.forEach(log => {
        const student = students.find(s => s.id === log.studentId);
        if (student) {
          const row = [
            log.date,
            student.rollNumber,
            `"${student.name}"`,
            `"${student.department}"`,
            student.semester,
            log.timeIn,
            log.status
          ].join(",");
          csvContent += row + "\r\n";
        }
      });

      // Create download trigger
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `SystemAttend_Attendance_Report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setDownloading(false);
    }, 1200); // Premium delay simulation
  };

  return (
    <div className={styles.container}>
      {/* CSV Export Bar */}
      <section className={styles.actionRow} aria-label="Export Actions">
        <div className={styles.reportSummary}>
          <h2 className={styles.title}>System Analytics Export</h2>
          <p className={styles.subtitle}>Download localized registry files for external import in Excel / CSV.</p>
        </div>
        <button 
          className={styles.downloadBtn} 
          onClick={handleDownloadCSV}
          disabled={downloading || logs.length === 0}
        >
          {downloading ? (
            <>
              <Calendar size={18} className="animate-spin" />
              <span>Generating Report...</span>
            </>
          ) : (
            <>
              <FileSpreadsheet size={18} />
              <span>Download Excel Report</span>
            </>
          )}
        </button>
      </section>

      {/* Metrics Row */}
      <section className={styles.metricsGrid} aria-label="Key Metrics">
        <div className={`glass-panel ${styles.metricCard}`}>
          <span className={styles.metricLabel}>Monthly Average Rate</span>
          <span className={styles.metricValue}>{overallAttendanceRate}%</span>
          <span className={styles.metricFooter}>Based on {totalSessions} session days</span>
        </div>
        <div className={`glass-panel ${styles.metricCard}`}>
          <span className={styles.metricLabel}>Top Academic Dept</span>
          <span className={styles.metricValue} style={{ fontSize: '1.25rem', color: 'var(--accent-blue)', height: '36px', display: 'flex', alignItems: 'center' }}>
            {topDept ? `${topDept.department} (${topDept.rate}%)` : '—'}
          </span>
          <span className={styles.metricFooter}>Highest attendance record</span>
        </div>
        <div className={`glass-panel ${styles.metricCard}`}>
          <span className={styles.metricLabel}>Critical Warnings</span>
          <span className={styles.metricValue} style={{ color: defaulterList.length > 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
            {defaulterList.length} Students
          </span>
          <span className={styles.metricFooter}>Attendance score below 75%</span>
        </div>
      </section>

      {/* Tables Breakdown: Department-wise vs Defaulters */}
      <section className={styles.chartsGrid}>
        {/* Department Table */}
        <div className={`glass-panel ${styles.detailsCard}`}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={18} style={{ color: 'var(--accent-blue)' }} />
            <span>Academic Departments Summary</span>
          </h3>

          <table className={styles.table}>
            <thead>
              <tr>
                <th>Department</th>
                <th>Students</th>
                <th>Total Swipes</th>
                <th>Attendance Score</th>
              </tr>
            </thead>
            <tbody>
              {departmentStats.map((dept) => (
                <tr key={dept.department}>
                  <td style={{ fontWeight: 600, color: 'var(--text-white)' }}>{dept.department}</td>
                  <td>{dept.studentCount} Students</td>
                  <td>{dept.presentCount} / {dept.totalSlots}</td>
                  <td>
                    <div className={styles.progressBarContainer}>
                      <div className={styles.progressBarTrack}>
                        <div 
                          className={styles.progressBarFill} 
                          style={{ 
                            width: `${dept.rate}%`,
                            background: dept.rate < 75 
                              ? 'linear-gradient(to right, var(--accent-red), #e53935)' 
                              : 'linear-gradient(to right, var(--accent-blue), var(--accent-purple))'
                          }} 
                        />
                      </div>
                      <span className={styles.progressPct}>{dept.rate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Warning Threshold Defaulters */}
        <div className={`glass-panel ${styles.defaultersCard}`}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-red)' }}>
            <AlertTriangle size={18} />
            <span>Attendance Warnings (&lt;75%)</span>
          </h3>

          <div className={styles.defaultersList}>
            {defaulterList.length > 0 ? (
              defaulterList.map((stud) => (
                <div key={stud.id} className={styles.defaulterItem}>
                  <div className={styles.studentMeta}>
                    <Avatar 
                      name={stud.name} 
                      photoUrl={stud.photoUrl} 
                      size="sm" 
                    />
                    <div className={styles.studentInfo}>
                      <span className={styles.studentName}>{stud.name}</span>
                      <span className={styles.studentRoll}>{stud.rollNumber} • {stud.department}</span>
                    </div>
                  </div>
                  <span className={styles.attendanceScore}>{stud.rate}%</span>
                </div>
              ))
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 0', gap: '10px', flexGrow: 1, justifyContent: 'center' }}>
                <Award size={32} style={{ color: 'var(--accent-green)' }} />
                <span>All students meet attendance targets.</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Reports;

/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/pages/Reports.jsx */
import React, { useState, useEffect } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { attendanceService, getErrorMessage } from '../services/api';
import Avatar from '../components/Avatar';
import { FileSpreadsheet, Download, AlertTriangle, Award, Calendar, Loader } from 'lucide-react';
import styles from './Reports.module.css';

const Reports = () => {
  const { students, logs } = useAttendance();
  
  // Reports API Stats State
  const [reportData, setReportData] = useState({
    totalSessions: 0,
    overallRate: 0,
    departmentStats: [],
    defaulterList: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  // Fetch reports from MongoDB Express API
  const fetchReportsSummary = async () => {
    try {
      const res = await attendanceService.getReportsSummary();
      if (res.success) {
        setReportData(res.data);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsSummary();
  }, [logs]); // Refresh statistics if check-ins occur

  // Find top department
  const topDept = reportData.departmentStats.length > 0 
    ? [...reportData.departmentStats].sort((a, b) => b.rate - a.rate)[0] 
    : null;

  // 4. Download Excel (CSV) Report
  const handleDownloadCSV = () => {
    setDownloading(true);

    setTimeout(() => {
      let csvContent = "\uFEFF"; // Byte Order Mark for Excel encoding compatibility
      csvContent += "Date,Roll Number,Name,Department,Semester,Time In,Status\r\n";

      // Compile rows sorted by date (newest first)
      const sortedLogs = [...logs].sort((a, b) => b.date.localeCompare(a.date));
      
      sortedLogs.forEach(log => {
        // Find matching student details from context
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

  if (loading && reportData.departmentStats.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', color: 'var(--text-secondary)', gap: '16px' }}>
        <Loader size={36} className="animate-spin" style={{ color: 'var(--accent-blue)' }} />
        <span>Compiling Performance Data...</span>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(255, 23, 68, 0.1)', border: '1px solid rgba(255, 23, 68, 0.2)', borderRadius: 'var(--radius-sm)', color: 'var(--accent-red)', fontSize: '0.85rem' }}>
          Database Sync Alert: {error}
        </div>
      )}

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
              <Loader size={18} className="animate-spin" />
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
          <span className={styles.metricValue}>{reportData.overallRate}%</span>
          <span className={styles.metricFooter}>Based on {reportData.totalSessions} session days</span>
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
          <span className={styles.metricValue} style={{ color: reportData.defaulterList.length > 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
            {reportData.defaulterList.length} Students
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
              {reportData.departmentStats.map((dept) => (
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
            {reportData.defaulterList.length > 0 ? (
              reportData.defaulterList.map((stud) => (
                <div key={stud._id || stud.id} className={styles.defaulterItem}>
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

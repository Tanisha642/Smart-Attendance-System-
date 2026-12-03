/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/pages/Dashboard.jsx */
import React from 'react';
import { Link } from 'react-router-dom';
import { useAttendance } from '../context/AttendanceContext';
import StatCard from '../components/StatCard';
import MiniChart from '../components/MiniChart';
import Avatar from '../components/Avatar';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Percent, 
  Activity,
  ArrowRight
} from 'lucide-react';
import styles from './Dashboard.module.css';

const Dashboard = () => {
  const { students, logs } = useAttendance();

  // Get current date formatted as YYYY-MM-DD
  const today = new Date().toISOString().split('T')[0];

  // 1. Calculate stats for TODAY
  const todayLogs = logs.filter(log => log.date === today);
  const presentToday = todayLogs.filter(log => log.status === 'Present' || log.status === 'Late').length;
  const absentToday = Math.max(0, students.length - presentToday);
  const attendanceRate = students.length > 0 
    ? Math.round((presentToday / students.length) * 100) 
    : 0;

  // 2. Map recent logs with Student info
  const recentActivities = logs
    .slice(0, 5) // Get 5 latest entries
    .map(log => {
      const student = students.find(s => s.id === log.studentId);
      return { ...log, student };
    })
    .filter(item => item.student); // Ensure student exists

  // 3. Dynamic trend data calculation (last 5 dates in history)
  const getTrendData = () => {
    // Unique dates from logs, sorted ascending
    const uniqueDates = [...new Set(logs.map(l => l.date))]
      .sort()
      .slice(-5); // Last 5 days

    // If we have fewer than 2 days, provide static fallback dates for preview
    const dates = uniqueDates.length >= 3 ? uniqueDates : ['2026-06-01', '2026-06-02', '2026-06-03', '2026-06-04', '2026-06-05'];
    
    const chartLabels = dates.map(d => {
      const parts = d.split('-');
      // Return Month-Day format, e.g. "Jun 01"
      const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
      return dateObj.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
    });

    const chartData = dates.map(d => {
      const dayLogs = logs.filter(l => l.date === d);
      const presentCount = dayLogs.filter(l => l.status === 'Present' || l.status === 'Late').length;
      return students.length > 0 
        ? Math.round((presentCount / students.length) * 100) 
        : 0;
    });

    return { chartLabels, chartData };
  };

  const { chartLabels, chartData } = getTrendData();

  return (
    <div className={styles.dashboardGrid}>
      {/* 4 Summary Stat Cards */}
      <section className={styles.statsRow} aria-label="Key Statistics">
        <StatCard
          label="Total Registered Students"
          value={students.length}
          icon={Users}
          trend="+2 registered this week"
          trendDirection="up"
          color="blue"
        />
        <StatCard
          label="Present Today"
          value={presentToday}
          icon={UserCheck}
          trend={`${todayLogs.filter(l => l.status === 'Late').length} late check-ins`}
          trendDirection="up"
          color="green"
        />
        <StatCard
          label="Absent Today"
          value={absentToday}
          icon={UserX}
          trend={`${absentToday > 2 ? 'Action required' : 'Optimal range'}`}
          trendDirection={absentToday > 2 ? 'down' : 'up'}
          color="red"
        />
        <StatCard
          label="Attendance Rate"
          value={`${attendanceRate}%`}
          icon={Percent}
          trend={attendanceRate >= 85 ? 'Above target (85%)' : 'Below target (85%)'}
          trendDirection={attendanceRate >= 85 ? 'up' : 'down'}
          color="orange"
        />
      </section>

      {/* Main Row: SVG Chart + Recent Activity */}
      <section className={styles.mainRow}>
        {/* Weekly Trend Chart */}
        <MiniChart 
          title="Daily Attendance Performance"
          data={chartData}
          labels={chartLabels}
        />

        {/* Recent Scan Logs Panel */}
        <div className={`glass-panel ${styles.activityCard}`}>
          <div className={styles.activityHeader}>
            <h3 className={styles.cardTitle}>
              <Activity size={20} className="text-accent-blue" style={{ color: 'var(--accent-blue)' }} />
              <span>Recent Activity Feed</span>
            </h3>
            <Link to="/history" className={styles.viewAllLink}>
              <span>View Logs</span>
              <ArrowRight size={14} style={{ marginLeft: 4, verticalAlign: 'middle' }} />
            </Link>
          </div>

          <div className={styles.activityList}>
            {recentActivities.length > 0 ? (
              recentActivities.map((act) => (
                <div key={act.id} className={styles.activityItem}>
                  <div className={styles.studentMeta}>
                    <Avatar 
                      name={act.student.name} 
                      photoUrl={act.student.photoUrl} 
                      size="sm" 
                    />
                    <div className={styles.studentInfo}>
                      <span className={styles.studentName}>{act.student.name}</span>
                      <span className={styles.studentRoll}>{act.student.rollNumber}</span>
                    </div>
                  </div>

                  <div className={styles.activityDetails}>
                    <span className={styles.timeText}>{act.timeIn}</span>
                    <span className={`${styles.badge} ${
                      act.status === 'Present' 
                        ? styles.presentBadge 
                        : act.status === 'Late' 
                        ? styles.lateBadge 
                        : styles.absentBadge
                    }`}>
                      {act.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className={styles.emptyState}>
                <Users size={32} />
                <span>No logs recorded for today.</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;

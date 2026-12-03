/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/pages/Dashboard.jsx */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAttendance } from '../context/AttendanceContext';
import { attendanceService, getErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import MiniChart from '../components/MiniChart';
import Avatar from '../components/Avatar';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Percent, 
  Activity,
  ArrowRight,
  Loader
} from 'lucide-react';
import styles from './Dashboard.module.css';

const Dashboard = () => {
  const { students, logs } = useAttendance();

  // Dashboard API Stats State
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    attendanceRate: 0,
    recentLogs: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch stats from MongoDB Express API
  const fetchDashboardStats = async () => {
    try {
      const res = await attendanceService.getDashboardStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, [logs]); // Refresh stats when checks occur in database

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

  if (loading && stats.totalStudents === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', color: 'var(--text-secondary)', gap: '16px' }}>
        <Loader size={36} className="animate-spin" style={{ color: 'var(--accent-blue)' }} />
        <span>Loading Real-time Metrics...</span>
      </div>
    );
  }

  return (
    <div className={styles.dashboardGrid}>
      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(255, 23, 68, 0.1)', border: '1px solid rgba(255, 23, 68, 0.2)', borderRadius: 'var(--radius-sm)', color: 'var(--accent-red)', fontSize: '0.85rem' }}>
          Database Sync Alert: {error}
        </div>
      )}

      {/* 4 Summary Stat Cards */}
      <section className={styles.statsRow} aria-label="Key Statistics">
        <StatCard
          label="Total Registered Students"
          value={stats.totalStudents}
          icon={Users}
          trend="Real-time registry count"
          trendDirection="up"
          color="blue"
        />
        <StatCard
          label="Present Today"
          value={stats.presentToday}
          icon={UserCheck}
          trend="Present/Late checked-in"
          trendDirection="up"
          color="green"
        />
        <StatCard
          label="Absent Today"
          value={stats.absentToday}
          icon={UserX}
          trend="Absent/Pending swipe"
          trendDirection={stats.absentToday > 2 ? 'down' : 'up'}
          color="red"
        />
        <StatCard
          label="Attendance Rate"
          value={`${stats.attendanceRate}%`}
          icon={Percent}
          trend={stats.attendanceRate >= 85 ? 'Above target (85%)' : 'Below target (85%)'}
          trendDirection={stats.attendanceRate >= 85 ? 'up' : 'down'}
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
            {stats.recentLogs.length > 0 ? (
              stats.recentLogs.map((act) => (
                <div key={act._id || act.id} className={styles.activityItem}>
                  <div className={styles.studentMeta}>
                    <Avatar 
                      name={act.student?.name || 'Unknown'} 
                      photoUrl={act.student?.photoUrl || ''} 
                      size="sm" 
                    />
                    <div className={styles.studentInfo}>
                      <span className={styles.studentName}>{act.student?.name || 'Deleted Student'}</span>
                      <span className={styles.studentRoll}>{act.student?.rollNumber || '—'}</span>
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
                <span>No logs recorded.</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;

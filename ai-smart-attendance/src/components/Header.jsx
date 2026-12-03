/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/components/Header.jsx */
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import styles from './Header.module.css';

const Header = ({ onMenuClick }) => {
  const location = useLocation();
  const [time, setTime] = useState(new Date());

  // Keep clock updated in real-time
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Compute Page Title depending on the Route
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard':
        return 'System Dashboard';
      case '/attendance':
        return 'Live Recognition Scanner';
      case '/register':
        return 'Register New Student';
      case '/history':
        return 'Attendance Registry Logs';
      case '/reports':
        return 'Reports & Performance Analytics';
      case '/settings':
        return 'System Preferences';
      default:
        return 'Portal';
    }
  };

  // Format date: "Friday, June 5, 2026"
  const formatDate = (dateObj) => {
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Format time: "17:44:31"
  const formatTime = (dateObj) => {
    return dateObj.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <button className={styles.menuBtn} onClick={onMenuClick} title="Open Menu">
          <Menu size={24} />
        </button>
        <h1 className={styles.pageTitle}>{getPageTitle()}</h1>
      </div>

      <div className={styles.rightSection}>
        <div className={styles.statusIndicator}>
          <span className={styles.statusDot} />
          <span>AI Engine Online</span>
        </div>
        <div className={styles.dateTime}>
          <span className={styles.time}>{formatTime(time)}</span>
          <span className={styles.date}>{formatDate(time)}</span>
        </div>
      </div>
    </header>
  );
};

export default Header;

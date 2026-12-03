/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/components/Sidebar.jsx */
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAttendance } from '../context/AttendanceContext';
import Avatar from './Avatar';
import { 
  LayoutDashboard, 
  Camera, 
  UserPlus, 
  Users,
  ClipboardCheck,
  History, 
  BarChart3, 
  Settings as SettingsIcon, 
  LogOut,
  Brain
} from 'lucide-react';
import styles from './Sidebar.module.css';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAttendance();

  const navigationItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Live Scanner', path: '/attendance', icon: Camera },
    { name: 'Manual Attendance', path: '/manual-attendance', icon: ClipboardCheck },
    { name: 'Register Student', path: '/register', icon: UserPlus },
    { name: 'Manage Students', path: '/students', icon: Users },
    { name: 'Attendance History', path: '/history', icon: History },
    { name: 'Reports & Analytics', path: '/reports', icon: BarChart3 },
    { name: 'System Settings', path: '/settings', icon: SettingsIcon },
  ];

  return (
    <>
      {/* Overlay Backdrop for Mobile screens when sidebar is open */}
      {isOpen && <div className={styles.backdrop} onClick={onClose} />}

      <aside className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.logoContainer}>
          <div className={styles.logoIcon}>
            <Brain size={24} />
          </div>
          <div className={styles.logoText}>
            <span>SystemAttend</span>
            <span className={styles.logoSubtext}>AI Attendance</span>
          </div>
        </div>

        <nav className={styles.navigation}>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose} // Close sidebar on link click (mobile)
                className={({ isActive }) => 
                  `${styles.navLink} ${isActive ? styles.activeLink : ''}`
                }
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {user && (
          <div className={styles.userProfile}>
            <Avatar 
              name={user.name} 
              photoUrl={user.avatarUrl} 
              size="md" 
              style={{ border: '2px solid var(--accent-blue)', boxShadow: '0 0 10px var(--accent-blue-glow)' }}
            />
            <div className={styles.userInfo}>
              <span className={styles.userName}>{user.name}</span>
              <span className={styles.userRole}>{user.role}</span>
            </div>
            <button 
              className={styles.logoutBtn} 
              onClick={logout}
              title="Sign Out"
            >
              <LogOut size={20} />
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;

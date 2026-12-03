/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/components/Layout.jsx */
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import styles from './Layout.module.css';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className={styles.wrapper}>
      {/* Navigation Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

      {/* Main viewport area */}
      <div className={styles.mainContainer}>
        {/* Top Control Bar */}
        <Header onMenuClick={toggleSidebar} />

        {/* Scrollable Page Body */}
        <main className={`${styles.content} animate-fade-in`}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;

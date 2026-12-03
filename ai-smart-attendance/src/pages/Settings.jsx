/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/pages/Settings.jsx */
import React, { useState } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { Settings as SettingsIcon, Sliders, Cpu, User, Database, ShieldAlert } from 'lucide-react';
import Avatar from '../components/Avatar';
import styles from './Settings.module.css';

const Settings = () => {
  const { settings, updateSettings, user } = useAttendance();
  const [successMsg, setSuccessMsg] = useState('');

  // Handle configuration changes
  const handleThresholdChange = (e) => {
    updateSettings({ confidenceThreshold: parseInt(e.target.value) });
    showSaveFeedback();
  };

  const handleSelectChange = (e) => {
    updateSettings({ cameraSource: e.target.value });
    showSaveFeedback();
  };

  const handleToggleSound = (e) => {
    updateSettings({ soundNotifications: e.target.checked });
    showSaveFeedback();
  };

  const handleToggleTheme = (e) => {
    updateSettings({ darkMode: e.target.checked });
    showSaveFeedback();
  };

  const showSaveFeedback = () => {
    setSuccessMsg('System configurations synced successfully.');
    setTimeout(() => {
      setSuccessMsg('');
    }, 3000);
  };

  // Resets local storage and refreshes
  const handleResetSystem = () => {
    const confirm = window.confirm(
      "CAUTION: This will clear all registered students and attendance records from localStorage and restore original demo seed data. Proceed?"
    );
    if (confirm) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className={styles.container}>
      {/* Biometrics and Hardware Panel */}
      <div className={`glass-panel ${styles.card}`}>
        <h2 className={styles.cardTitle}>
          <Cpu size={22} style={{ color: 'var(--accent-blue)' }} />
          <span>Biometric & Hardware Core</span>
        </h2>

        {successMsg && <div className={styles.saveAlert}>{successMsg}</div>}

        <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Biometric Face Match Threshold</label>
            <div className={styles.rangeGroup}>
              <input
                type="range"
                min="70"
                max="99"
                className={styles.rangeSlider}
                value={settings.confidenceThreshold}
                onChange={handleThresholdChange}
              />
              <span className={styles.rangeValue}>{settings.confidenceThreshold}%</span>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Higher values decrease false positives but require more precise lighting.
            </span>
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Simulated Webcam Capture Source</label>
            <select
              className={styles.select}
              value={settings.cameraSource}
              onChange={handleSelectChange}
            >
              <option value="front">FaceCam Pro (Front Integrated)</option>
              <option value="rear">Back WebCam (USB Video Device)</option>
              <option value="virtual">SystemAttend AI Virtual Scanner</option>
            </select>
          </div>
        </form>
      </div>

      {/* System Preferences Card */}
      <div className={`glass-panel ${styles.card}`}>
        <h2 className={styles.cardTitle}>
          <Sliders size={22} style={{ color: 'var(--accent-blue)' }} />
          <span>General Preferences</span>
        </h2>

        <div className={styles.form}>
          {/* Audio toggle */}
          <div className={styles.toggleGroup}>
            <div className={styles.toggleInfo}>
              <span className={styles.toggleLabel}>Audio Chime Notifications</span>
              <span className={styles.toggleDesc}>Play retro-futuristic chime upon successful face match.</span>
            </div>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={settings.soundNotifications}
                onChange={handleToggleSound}
              />
              <span className={styles.slider} />
            </label>
          </div>

          {/* Theme toggle */}
          <div className={styles.toggleGroup}>
            <div className={styles.toggleInfo}>
              <span className={styles.toggleLabel}>Dark Mode</span>
              <span className={styles.toggleDesc}>Toggle dark mode user interface.</span>
            </div>
            <label className={styles.switch}>
              <input
                type="checkbox"
                checked={settings.darkMode}
                onChange={handleToggleTheme}
              />
              <span className={styles.slider} />
            </label>
          </div>

          {/* Account Profile Box */}
          {user && (
            <div className={styles.accountSection}>
              <Avatar 
                name={user.name} 
                photoUrl={user.avatarUrl} 
                size="md" 
                style={{ border: '2px solid var(--accent-blue)' }}
              />
              <div className={styles.accountDetails}>
                <span className={styles.label} style={{ fontSize: '0.7rem', color: 'var(--accent-blue)' }}>Logged In Operator</span>
                <span style={{ fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--text-white)' }}>{user.name}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.role} • {user.email}</span>
              </div>
            </div>
          )}

          {/* Wipe local Database */}
          <div className={styles.inputGroup} style={{ marginTop: 12 }}>
            <button className={styles.btnDanger} onClick={handleResetSystem}>
              <Database size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
              <span>Reset Local Database Cache</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

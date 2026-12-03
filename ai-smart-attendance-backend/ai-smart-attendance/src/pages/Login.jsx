/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/pages/Login.jsx */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAttendance } from '../context/AttendanceContext';
import { Lock, User, Brain, ArrowRight } from 'lucide-react';
import styles from './Login.module.css';

const Login = () => {
  const { login } = useAttendance();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Give a short mock loading animation for premium feel
    setTimeout(() => {
      const result = login(username, password);
      setLoading(false);
      if (result.success) {
        navigate('/');
      } else {
        setError(result.message);
      }
    }, 800);
  };

  return (
    <div className={styles.container}>
      {/* Glow Orbs background */}
      <div className={styles.backgroundEffects}>
        <div className={styles.glowOrb1} />
        <div className={styles.glowOrb2} />
      </div>

      <div className={`glass-panel ${styles.card} animate-fade-in`}>
        <div className={styles.cardHeader}>
          <div className={styles.logoIcon}>
            <Brain size={28} />
          </div>
          <h2 className={styles.title}>SystemAttend AI</h2>
          <p className={styles.subtitle}>Smart Face Recognition Attendance Portal</p>
        </div>

        {error && <div className={styles.errorAlert}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Admin Username</label>
            <div className={styles.inputWrapper}>
              <User size={18} className={styles.inputIcon} />
              <input
                type="text"
                className={styles.input}
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Access Key / Password</label>
            <div className={styles.inputWrapper}>
              <Lock size={18} className={styles.inputIcon} />
              <input
                type="password"
                className={styles.input}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className={styles.optionsRow}>
            <label className={styles.checkboxLabel}>
              <input type="checkbox" className={styles.checkbox} defaultChecked />
              <span>Remember Device</span>
            </label>
            <a href="#forgot" className={styles.forgotLink} onClick={(e) => { e.preventDefault(); alert("Use username: 'admin' and password: 'admin' to login."); }}>
              Reset Credentials?
            </a>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? 'Authenticating Core...' : 'Initialize Access'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className={styles.hintText}>
          Developer Bypass Credentials: <strong>admin / admin</strong>
        </p>
      </div>
    </div>
  );
};

export default Login;

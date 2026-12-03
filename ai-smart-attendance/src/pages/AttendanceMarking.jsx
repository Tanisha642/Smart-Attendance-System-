import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAttendance } from '../context/AttendanceContext';
import Avatar from '../components/Avatar';
import { Camera, VideoOff, Power, RefreshCw, CheckCircle, ClipboardCheck, AlertTriangle } from 'lucide-react';
import styles from './AttendanceMarking.module.css';

const AttendanceMarking = () => {
  const { students, logs, markAttendance, settings } = useAttendance();
  const navigate = useNavigate();

  const [isScanning, setIsScanning] = useState(false);
  const [sessionLogs, setSessionLogs] = useState([]); // Logs scanned in the current session
  const [detectedFace, setDetectedFace] = useState(null); // Current face bounding box state
  
  const scanIntervalRef = useRef(null);
  const faceClearTimeoutRef = useRef(null);

  // Play synthetic chime when a face is matched
  const playMatchChime = () => {
    if (!settings.soundNotifications) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      // Play a short retro-futuristic double-chime
      const now = ctx.currentTime;
      
      // Chime 1
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.frequency.setValueAtTime(880, now); // A5
      gain1.gain.setValueAtTime(0.08, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.15);

      // Chime 2 (offset slightly higher pitch)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.frequency.setValueAtTime(1320, now + 0.08); // E6
      gain2.gain.setValueAtTime(0.08, now + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.08);
      osc2.stop(now + 0.25);
    } catch (e) {
      console.warn('Sound synthesis blocked by browser autoplay rules.', e);
    }
  };

  // Start simulated face scanning
  const startScanning = () => {
    setIsScanning(true);
    setSessionLogs([]);
    setDetectedFace(null);
  };

  // Stop scanning
  const stopScanning = () => {
    setIsScanning(false);
    setDetectedFace(null);
    if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
    if (faceClearTimeoutRef.current) clearTimeout(faceClearTimeoutRef.current);
  };

  // Manage scanner simulator lifecycle
  useEffect(() => {
    if (isScanning) {
      // Create a cycle that detects a face every 5 seconds
      scanIntervalRef.current = setInterval(() => {
        // 1. Get students not already present today in this session to scan
        const alreadyScannedIds = sessionLogs.map(log => log.studentId);
        const remainingStudents = students.filter(s => !alreadyScannedIds.includes(s.id));
        
        // If all registered students check-in, cycle randomly
        const candidatePool = remainingStudents.length > 0 ? remainingStudents : students;
        if (candidatePool.length === 0) return;

        const randomStudent = candidatePool[Math.floor(Math.random() * candidatePool.length)];
        
        // 2. Randomize bounding box coordinates for scanning UI
        const boxWidth = Math.floor(Math.random() * 20) + 20; // 20% to 40% width
        const boxHeight = Math.floor(Math.random() * 20) + 25; // 25% to 45% height
        const boxTop = Math.floor(Math.random() * (50 - boxHeight / 2)) + 20;
        const boxLeft = Math.floor(Math.random() * (80 - boxWidth)) + 10;
        
        const matchConfidence = (Math.random() * (100 - settings.confidenceThreshold) + settings.confidenceThreshold).toFixed(1);

        // 3. Phase 1: Draw detection bounding box ("Analyzing Face...")
        setDetectedFace({
          style: {
            top: `${boxTop}%`,
            left: `${boxLeft}%`,
            width: `${boxWidth}%`,
            height: `${boxHeight}%`,
            borderColor: 'var(--accent-blue)'
          },
          label: 'LOCKING TARGET...',
          student: null
        });

        // 4. Phase 2: After 1.2s, match student and register check-in
        faceClearTimeoutRef.current = setTimeout(async () => {
          // Check if it's past 9:00 AM to mark Late
          const hours = new Date().getHours();
          const status = hours >= 9 ? 'Late' : 'Present';

          const markResult = await markAttendance(randomStudent.id, status);
          
          if (markResult.success) {
            setDetectedFace(prev => {
              if (!prev) return null;
              return {
                ...prev,
                style: {
                  ...prev.style,
                  borderColor: 'var(--accent-green)'
                },
                label: `MATCH: ${randomStudent.name} (${matchConfidence}%)`,
                student: randomStudent
              };
            });

            // Play successful match chime
            playMatchChime();

            // Append to local session list
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            setSessionLogs(prev => [
              {
                id: `session_${Date.now()}`,
                studentId: randomStudent.id,
                name: randomStudent.name,
                rollNumber: randomStudent.rollNumber,
                photoUrl: randomStudent.photoUrl,
                time: timestamp,
                confidence: matchConfidence,
                status
              },
              ...prev
            ]);
          } else {
            // Error from API (e.g. duplicate or connection loss)
            setDetectedFace(prev => {
              if (!prev) return null;
              return {
                ...prev,
                style: {
                  ...prev.style,
                  borderColor: 'var(--accent-red)'
                },
                label: markResult.message || 'ACCESS DENIED',
                student: null
              };
            });
          }

          // 5. Phase 3: Clear box after another 1.8 seconds (simulating student leaving camera view)
          faceClearTimeoutRef.current = setTimeout(() => {
            setDetectedFace(null);
          }, 1800);

        }, 1200);

      }, 4500);
    }

    return () => {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
      if (faceClearTimeoutRef.current) clearTimeout(faceClearTimeoutRef.current);
    };
  }, [isScanning, sessionLogs, students, settings.confidenceThreshold]);

  return (
    <div className={styles.containerPage}>
      {/* Mode Toggle Bar */}
      <div className={styles.modeToggleRow}>
        <button 
          className={`${styles.toggleBtn} ${styles.toggleActive}`}
          disabled
        >
          <Camera size={18} />
          <span>Face Recognition Attendance</span>
        </button>
        <button 
          className={`${styles.toggleBtn} ${styles.toggleInactive}`}
          onClick={() => navigate('/manual-attendance')}
        >
          <ClipboardCheck size={18} />
          <span>Manual Attendance Mode</span>
        </button>
      </div>

      <div className={styles.container}>
        {/* Camera Scanning Port Card */}
        <div className={`glass-panel ${styles.scannerCard}`}>
        <h2 className={styles.cardTitle}>
          <Camera size={22} style={{ color: 'var(--accent-blue)' }} />
          <span>Biometric Camera Portal</span>
        </h2>

        {/* Viewport Frame */}
        <div className={styles.viewportContainer}>
          {isScanning ? (
            <>
              {/* Animated HUD Grid overlay */}
              <div className={styles.hudOverlay}>
                <div className={styles.scannerLine} />
                
                {/* Visual corners overlay */}
                <div className={`${styles.corner} ${styles.topLeft}`} />
                <div className={`${styles.corner} ${styles.topRight}`} />
                <div className={`${styles.corner} ${styles.bottomLeft}`} />
                <div className={`${styles.corner} ${styles.bottomRight}`} />

                {/* Simulated Bounding Box for detected face */}
                {detectedFace && (
                  <div className={styles.faceBox} style={detectedFace.style}>
                    <div className={styles.faceLabel} style={{ background: detectedFace.student ? 'var(--accent-green)' : 'var(--accent-blue)' }}>
                      {detectedFace.label}
                    </div>
                  </div>
                )}
              </div>

              {/* Decorative scan screen image grid */}
              <div className={styles.offlineCover} style={{ background: 'radial-gradient(circle, #0f1c30 0%, #030814 100%)' }}>
                <RefreshCw size={44} className="animate-spin" style={{ color: 'rgba(0, 229, 255, 0.4)', animation: 'spin 12s linear infinite' }} />
                <span className={styles.offlineText} style={{ color: 'var(--accent-blue)', textShadow: '0 0 10px var(--accent-blue-glow)' }}>
                  Live Camera Feed Active
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Scanning for registered facial models...</span>
              </div>
            </>
          ) : (
            <div className={styles.offlineCover}>
              <AlertTriangle size={48} style={{ color: 'var(--accent-orange)' }} />
              <span className={styles.offlineText} style={{ color: 'var(--text-main)', fontSize: '1rem', textTransform: 'none', letterSpacing: 'normal', fontWeight: 'bold', textAlign: 'center', maxWidth: '80%' }}>
                Face Recognition unavailable. Please use Manual Attendance Mode.
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Camera stream is offline. Switch mode to check-in manually.</span>
              <button 
                className={`${styles.btn} ${styles.btnStart}`} 
                style={{ marginTop: '16px' }}
                onClick={() => navigate('/manual-attendance')}
              >
                <ClipboardCheck size={18} />
                <span>Switch to Manual Attendance</span>
              </button>
            </div>
          )}
        </div>

        {/* Start / Stop scan row */}
        <div className={styles.controlsRow}>
          {!isScanning ? (
            <button className={`${styles.btn} ${styles.btnStart}`} onClick={startScanning}>
              <Power size={18} />
              <span>Start Session Scanner</span>
            </button>
          ) : (
            <button className={`${styles.btn} ${styles.btnStop}`} onClick={stopScanning}>
              <Power size={18} />
              <span>Terminate Session Scanner</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Session Match Registry */}
      <div className={`glass-panel ${styles.statusCard}`}>
        <div className={styles.statusHeader}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Matched In Session</h3>
          {isScanning && <span className={styles.sessionBadge}>Live Feed</span>}
        </div>

        <div className={styles.scanList}>
          {sessionLogs.length > 0 ? (
            sessionLogs.map((log) => (
              <div key={log.id} className={styles.scanItem}>
                <div className={styles.studentMeta}>
                  <Avatar 
                    name={log.name} 
                    photoUrl={log.photoUrl} 
                    size="sm" 
                  />
                  <div className={styles.info}>
                    <span className={styles.name}>{log.name}</span>
                    <span className={styles.roll}>{log.rollNumber}</span>
                  </div>
                </div>

                <div className={styles.matchMeta}>
                  <span className={styles.matchPct}>{log.confidence}% MATCH</span>
                  <span className={styles.time}>{log.time} • <span style={{ color: log.status === 'Late' ? 'var(--accent-orange)' : 'var(--accent-green)' }}>{log.status}</span></span>
                </div>
              </div>
            ))
          ) : (
            <div className={styles.emptyState}>
              <CheckCircle size={36} style={{ color: 'var(--text-muted)' }} />
              <span>{isScanning ? 'Awaiting biometric matches. Position face inside camera frame.' : 'Scanner is offline. Start the scan stream to view real-time detections.'}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);
};

export default AttendanceMarking;

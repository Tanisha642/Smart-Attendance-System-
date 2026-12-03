/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/pages/StudentRegistration.jsx */
import React, { useState, useRef } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { DEPARTMENTS, SEMESTERS } from '../data/mockData';
import Avatar from '../components/Avatar';
import { UserPlus, Upload, Trash2, ShieldCheck, Users } from 'lucide-react';
import styles from './StudentRegistration.module.css';

const StudentRegistration = () => {
  const { students, registerStudent } = useAttendance();
  const fileInputRef = useRef(null);

  // Form states
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [semester, setSemester] = useState(SEMESTERS[0]);
  const [photo, setPhoto] = useState(''); // Base64 data URL
  
  // UI states
  const [isDragOver, setIsDragOver] = useState(false);
  const [notification, setNotification] = useState('');
  const [error, setError] = useState('');

  // Handle image conversion to Base64
  const processImageFile = (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPG, or JPEG).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Image file is too large (maximum size is 2MB).');
      return;
    }

    setError('');
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhoto(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    processImageFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    processImageFile(file);
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleRemovePhoto = (e) => {
    e.stopPropagation();
    setPhoto('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotification('');

    // Check if Roll number exists
    const duplicate = students.find(s => s.rollNumber.toUpperCase() === rollNumber.toUpperCase());
    if (duplicate) {
      setError(`Roll number "${rollNumber}" is already registered to ${duplicate.name}.`);
      return;
    }

    // Default avatar fallback if no photo uploaded
    const photoUrl = photo || '';

    const newStudent = {
      name,
      rollNumber: rollNumber.toUpperCase(),
      department,
      semester,
      photoUrl
    };

    const result = await registerStudent(newStudent);

    if (result) {
      // Show Success feedback
      setNotification(`Successfully registered Student: ${name} (${rollNumber})`);
      
      // Reset Form
      setName('');
      setRollNumber('');
      setDepartment(DEPARTMENTS[0]);
      setSemester(SEMESTERS[0]);
      setPhoto('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }

    // Scroll top / hide notification after 5s
    setTimeout(() => {
      setNotification('');
    }, 5000);
  };

  // Get recently registered (last 5 in system)
  const recentStudents = students.slice(0, 5);

  return (
    <div className={styles.container}>
      {/* Registration Form Panel */}
      <div className={`glass-panel ${styles.formCard}`}>
        <h2 className={styles.cardTitle}>
          <UserPlus size={22} style={{ color: 'var(--accent-blue)' }} />
          <span>Biometric Registry Form</span>
        </h2>

        {notification && (
          <div className={`${styles.alert} ${styles.alertSuccess}`}>
            <ShieldCheck size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
            <span>{notification}</span>
          </div>
        )}

        {error && (
          <div className={`${styles.alert}`} style={{ background: 'rgba(255, 23, 68, 0.1)', border: '1px solid rgba(255, 23, 68, 0.2)', color: 'var(--accent-red)' }}>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formRow}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Full Name</label>
              <input
                type="text"
                className={styles.input}
                placeholder="Enter full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Roll Number / ID</label>
              <input
                type="text"
                className={styles.input}
                placeholder="e.g. CS2026102"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Department</label>
              <select
                className={styles.select}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
              >
                {DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Current Semester</label>
              <select
                className={styles.select}
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                required
              >
                {SEMESTERS.map(sem => (
                  <option key={sem} value={sem}>{sem}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Photo upload zone */}
          <div className={styles.inputGroup}>
            <label className={styles.label}>Face Recognition Profile Photo</label>
            <div 
              className={`${styles.uploadZone} ${isDragOver ? styles.uploadZoneHover : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerFileInput}
            >
              <input
                type="file"
                ref={fileInputRef}
                className={styles.fileInput}
                accept="image/*"
                onChange={handleFileChange}
              />
              
              {photo ? (
                <div className={styles.previewContainer}>
                  <img src={photo} alt="Upload preview" className={styles.previewImage} />
                  <span className={styles.uploadSubtext}>Ready for facial biometrics registration</span>
                  <button type="button" className={styles.removeImageBtn} onClick={handleRemovePhoto}>
                    <Trash2 size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                    Remove Image
                  </button>
                </div>
              ) : (
                <>
                  <Upload size={32} className={styles.uploadIcon} />
                  <span className={styles.uploadText}>
                    <span>Click to browse</span> or drag and drop image here
                  </span>
                  <span className={styles.uploadSubtext}>Supported formats: JPG, PNG (Max 2MB)</span>
                </>
              )}
            </div>
          </div>

          <button type="submit" className={styles.submitBtn}>
            <UserPlus size={18} />
            <span>Complete Registration</span>
          </button>
        </form>
      </div>

      {/* Recently Registered Column */}
      <div className={`glass-panel ${styles.recentCard}`}>
        <h3 className={styles.cardTitle} style={{ borderBottomColor: 'var(--glass-border)' }}>
          <Users size={20} style={{ color: 'var(--accent-purple)' }} />
          <span>Recently Registered</span>
        </h3>
        <div className={styles.recentList}>
          {recentStudents.map(student => (
            <div key={student.id} className={styles.recentItem}>
              <Avatar 
                name={student.name} 
                photoUrl={student.photoUrl} 
                size="md" 
              />
              <div className={styles.info}>
                <span className={styles.name}>{student.name}</span>
                <span className={styles.roll}>{student.rollNumber}</span>
                <span className={styles.deptSem}>{student.department} • {student.semester}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentRegistration;

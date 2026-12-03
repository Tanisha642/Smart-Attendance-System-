/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/pages/ManageStudents.jsx */
import React, { useState, useRef } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { DEPARTMENTS, SEMESTERS } from '../data/mockData';
import Avatar from '../components/Avatar';
import { 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Camera, 
  X, 
  Save, 
  AlertTriangle, 
  Check, 
  Info,
  Calendar,
  Phone,
  User,
  BookOpen,
  Mail
} from 'lucide-react';
import styles from './ManageStudents.module.css';

const ManageStudents = () => {
  const { students, logs, updateStudent, deleteStudent, loading } = useAttendance();
  const fileInputRef = useRef(null);

  // Filter and Search States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedSem, setSelectedSem] = useState('');

  // Selected Student States for Modals
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Edit Form Fields State
  const [editName, setEditName] = useState('');
  const [editRoll, setEditRoll] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editSem, setEditSem] = useState('');
  const [editContact, setEditContact] = useState('');
  const [editPhoto, setEditPhoto] = useState(''); // Base64 encoding
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [globalNotification, setGlobalNotification] = useState('');
  const [globalError, setGlobalError] = useState('');

  // Search/Filter logic
  const filteredStudents = students.filter(student => {
    const nameMatch = student.name.toLowerCase().includes(searchTerm.toLowerCase());
    const rollMatch = student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const searchMatch = nameMatch || rollMatch;
    
    const deptMatch = !selectedDept || student.department === selectedDept;
    const semMatch = !selectedSem || student.semester === selectedSem;
    
    return searchMatch && deptMatch && semMatch;
  });

  // Calculate stats for details view
  const getStudentStats = (studentId) => {
    const studentLogs = logs.filter(l => l.studentId === studentId);
    const totalPresent = studentLogs.filter(l => l.status === 'Present').length;
    const totalLate = studentLogs.filter(l => l.status === 'Late').length;
    const totalAbsent = studentLogs.filter(l => l.status === 'Absent').length;
    const totalClasses = [...new Set(logs.map(l => l.date))].length; // overall session days
    
    const presentDaysCount = totalPresent + totalLate;
    const rate = totalClasses > 0 ? Math.round((presentDaysCount / totalClasses) * 100) : 0;
    
    return {
      totalPresent,
      totalLate,
      totalAbsent,
      totalSessions: totalClasses,
      rate
    };
  };

  // Open Details View Modal
  const handleOpenDetails = (student) => {
    setSelectedStudent(student);
    setIsDetailsOpen(true);
  };

  // Open Edit Modal & Populate form fields
  const handleOpenEdit = (student) => {
    setSelectedStudent(student);
    setEditName(student.name);
    setEditRoll(student.rollNumber);
    setEditDept(student.department);
    setEditSem(student.semester);
    setEditContact(student.contactInfo || '');
    setEditPhoto(student.photoUrl || '');
    setEditError('');
    setEditSuccess('');
    setIsEditOpen(true);
  };

  // Open Delete Modal
  const handleOpenDelete = (student) => {
    setSelectedStudent(student);
    setIsDeleteOpen(true);
  };

  // Handle Photo upload processing
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setEditError('Please upload a valid image file.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setEditError('File size must not exceed 2MB.');
      return;
    }

    setEditError('');
    const reader = new FileReader();
    reader.onload = (event) => {
      setEditPhoto(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  // Save Student Modifications
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setEditError('');
    setEditSuccess('');

    if (!editName || !editRoll || !editDept || !editSem) {
      setEditError('Please populate all required fields.');
      return;
    }

    // Check duplicate roll number in other students
    const duplicate = students.find(s => s.id !== selectedStudent.id && s.rollNumber.toUpperCase() === editRoll.toUpperCase());
    if (duplicate) {
      setEditError(`Roll number "${editRoll}" is already assigned to ${duplicate.name}.`);
      return;
    }

    const payload = {
      name: editName,
      rollNumber: editRoll.toUpperCase(),
      department: editDept,
      semester: editSem,
      contactInfo: editContact,
      photoUrl: editPhoto
    };

    const res = await updateStudent(selectedStudent.id, payload);
    if (res.success) {
      setEditSuccess('Student registration updated successfully.');
      setTimeout(() => {
        setIsEditOpen(false);
      }, 1500);
    } else {
      setEditError(res.message || 'Error occurred while saving modifications.');
    }
  };

  // Delete Student Profile
  const handleDeleteStudent = async () => {
    setGlobalError('');
    setGlobalNotification('');
    try {
      const res = await deleteStudent(selectedStudent.id);
      if (res.success) {
        setGlobalNotification('Student and all related attendance records deleted successfully.');
        setIsDeleteOpen(false);
        setSelectedStudent(null);
        setTimeout(() => {
          setGlobalNotification('');
        }, 5000);
      } else {
        setGlobalError(res.message || 'Error occurred while deleting student.');
      }
    } catch (err) {
      setGlobalError('Failed to complete permanent removal. Database is inconsistent.');
    }
  };

  return (
    <div className={styles.container}>
      {/* Header and Filter Row */}
      <div className={`glass-panel ${styles.filterCard}`}>
        <div className={styles.filterHeader}>
          <h2 className={styles.title}>Student Directory</h2>
          <p className={styles.subtitle}>Manage student registry profiles, biometric photos, and contact info.</p>
        </div>

        <div className={styles.filterControls}>
          <div className={styles.searchWrapper}>
            <Search className={styles.searchIcon} size={18} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search by Name or Roll Number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className={styles.selectWrapper}>
            <BookOpen className={styles.filterSelectIcon} size={16} />
            <select
              className={styles.select}
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div className={styles.selectWrapper}>
            <Calendar className={styles.filterSelectIcon} size={16} />
            <select
              className={styles.select}
              value={selectedSem}
              onChange={(e) => setSelectedSem(e.target.value)}
            >
              <option value="">All Semesters</option>
              {SEMESTERS.map(sem => (
                <option key={sem} value={sem}>{sem}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {globalNotification && (
        <div className={`${styles.alert} ${styles.alertSuccess}`} style={{ marginTop: 24, marginBottom: 0 }}>
          <Check size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
          <span>{globalNotification}</span>
        </div>
      )}

      {globalError && (
        <div className={`${styles.alert} ${styles.alertError}`} style={{ marginTop: 24, marginBottom: 0 }}>
          <AlertTriangle size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
          <span>{globalError}</span>
        </div>
      )}

      {/* Directory Table */}
      <div className={`glass-panel ${styles.tableCard}`}>
        <div className={styles.tableHeader}>
          <span className={styles.countText}>
            Showing {filteredStudents.length} of {students.length} Registered Students
          </span>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Roll Number</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Reg Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className={styles.studentCell}>
                        <Avatar name={student.name} photoUrl={student.photoUrl} size="sm" />
                        <div className={styles.studentMeta}>
                          <span className={styles.studentName}>{student.name}</span>
                          <span className={styles.studentContact}>{student.contactInfo || 'No contact info'}</span>
                        </div>
                      </div>
                    </td>
                    <td className={styles.monoCell}>{student.rollNumber}</td>
                    <td>{student.department}</td>
                    <td>{student.semester}</td>
                    <td>{student.regDate || '—'}</td>
                    <td>
                      <div className={styles.actionsCell}>
                        <button 
                          className={`${styles.actionBtn} ${styles.btnView}`}
                          onClick={() => handleOpenDetails(student)}
                          title="View Attendance Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          className={`${styles.actionBtn} ${styles.btnEdit}`}
                          onClick={() => handleOpenEdit(student)}
                          title="Edit Student Profile"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          className={`${styles.actionBtn} ${styles.btnDelete}`}
                          onClick={() => handleOpenDelete(student)}
                          title="Delete Student"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className={styles.emptyRow}>
                    <AlertTriangle size={24} />
                    <span>No students found matching filters.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 1. STUDENT DETAILS MODAL */}
      {isDetailsOpen && selectedStudent && (() => {
        const stats = getStudentStats(selectedStudent.id);
        return (
          <div className={styles.modalOverlay} onClick={() => setIsDetailsOpen(false)}>
            <div className={`glass-panel ${styles.modalCard}`} onClick={(e) => e.stopPropagation()}>
              <button className={styles.closeBtn} onClick={() => setIsDetailsOpen(false)}>
                <X size={20} />
              </button>

              <div className={styles.modalHeader}>
                <Avatar name={selectedStudent.name} photoUrl={selectedStudent.photoUrl} size="lg" />
                <h3 className={styles.modalTitle}>{selectedStudent.name}</h3>
                <span className={styles.modalSubtitle}>{selectedStudent.rollNumber}</span>
              </div>

              <div className={styles.modalBody}>
                {/* Profile Data */}
                <div className={styles.detailsSection}>
                  <h4 className={styles.sectionHeader}>Registration Profile</h4>
                  <div className={styles.infoGrid}>
                    <div className={styles.infoItem}>
                      <BookOpen size={16} className={styles.infoIcon} />
                      <span className={styles.infoLabel}>Department:</span>
                      <span className={styles.infoValue}>{selectedStudent.department}</span>
                    </div>
                    <div className={styles.infoItem}>
                      <Calendar size={16} className={styles.infoIcon} />
                      <span className={styles.infoLabel}>Semester:</span>
                      <span className={styles.infoValue}>{selectedStudent.semester}</span>
                    </div>
                    <div className={styles.infoItem}>
                      <Calendar size={16} className={styles.infoIcon} />
                      <span className={styles.infoLabel}>Registered:</span>
                      <span className={styles.infoValue}>{selectedStudent.regDate || '—'}</span>
                    </div>
                    <div className={styles.infoItem}>
                      <Phone size={16} className={styles.infoIcon} />
                      <span className={styles.infoLabel}>Contact Info:</span>
                      <span className={styles.infoValue}>{selectedStudent.contactInfo || '—'}</span>
                    </div>
                  </div>
                </div>

                {/* Statistics Data */}
                <div className={styles.detailsSection}>
                  <h4 className={styles.sectionHeader}>Attendance Performance</h4>
                  
                  <div className={styles.statsGaugeContainer}>
                    <div className={styles.gaugeFillTrack}>
                      <div 
                        className={styles.gaugeFillBar} 
                        style={{ 
                          width: `${stats.rate}%`,
                          background: stats.rate < 75 ? 'var(--accent-red)' : 'var(--accent-green)'
                        }} 
                      />
                    </div>
                    <div className={styles.gaugeLabel}>
                      <span>Overall Rate</span>
                      <span className={styles.gaugeValue} style={{ color: stats.rate < 75 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                        {stats.rate}%
                      </span>
                    </div>
                  </div>

                  <div className={styles.statsSummaryGrid}>
                    <div className={styles.statsCardSummary}>
                      <span className={styles.statLabelSummary}>Attended</span>
                      <span className={styles.statValueSummary} style={{ color: 'var(--accent-green)' }}>{stats.totalPresent} Days</span>
                    </div>
                    <div className={styles.statsCardSummary}>
                      <span className={styles.statLabelSummary}>Late</span>
                      <span className={styles.statValueSummary} style={{ color: 'var(--accent-orange)' }}>{stats.totalLate} Days</span>
                    </div>
                    <div className={styles.statsCardSummary}>
                      <span className={styles.statLabelSummary}>Absent</span>
                      <span className={styles.statValueSummary} style={{ color: 'var(--accent-red)' }}>{stats.totalAbsent} Days</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button 
                  className={styles.btnSecondary} 
                  onClick={() => setIsDetailsOpen(false)}
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 2. EDIT STUDENT PROFILE MODAL */}
      {isEditOpen && selectedStudent && (
        <div className={styles.modalOverlay} onClick={() => setIsEditOpen(false)}>
          <div className={`glass-panel ${styles.modalCard} ${styles.editModal}`} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeBtn} onClick={() => setIsEditOpen(false)}>
              <X size={20} />
            </button>

            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Modify Student Registry</h3>
              <p className={styles.modalSubtitle}>Update fields and biometric profile photo.</p>
            </div>

            <form onSubmit={handleSaveEdit} className={styles.form}>
              {editSuccess && (
                <div className={`${styles.alert} ${styles.alertSuccess}`}>
                  <Check size={16} style={{ marginRight: 8 }} />
                  <span>{editSuccess}</span>
                </div>
              )}

              {editError && (
                <div className={`${styles.alert} ${styles.alertError}`}>
                  <AlertTriangle size={16} style={{ marginRight: 8 }} />
                  <span>{editError}</span>
                </div>
              )}

              {/* Photo Update Section */}
              <div className={styles.photoEditSection}>
                <div className={styles.photoContainer}>
                  <Avatar name={editName} photoUrl={editPhoto} size="xl" />
                  <button 
                    type="button" 
                    className={styles.photoUploadTrigger}
                    onClick={() => fileInputRef.current.click()}
                  >
                    <Camera size={16} />
                  </button>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  accept="image/*"
                  onChange={handlePhotoUpload}
                />
                <span className={styles.uploadHint}>Click camera icon to change profile image (biometric scanner source).</span>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Full Name</label>
                  <div className={styles.fieldWrapper}>
                    <User size={16} className={styles.fieldIcon} />
                    <input 
                      type="text" 
                      className={styles.input}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className={styles.inputGroup}>
                  <label className={styles.label}>Roll Number</label>
                  <div className={styles.fieldWrapper}>
                    <Info size={16} className={styles.fieldIcon} />
                    <input 
                      type="text" 
                      className={styles.input}
                      value={editRoll}
                      onChange={(e) => setEditRoll(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className={styles.inputGroup}>
                  <label className={styles.label}>Department</label>
                  <select 
                    className={styles.selectInput}
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value)}
                    required
                  >
                    {DEPARTMENTS.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.inputGroup}>
                  <label className={styles.label}>Semester</label>
                  <select 
                    className={styles.selectInput}
                    value={editSem}
                    onChange={(e) => setEditSem(e.target.value)}
                    required
                  >
                    {SEMESTERS.map(sem => (
                      <option key={sem} value={sem}>{sem}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.inputGroup} style={{ gridColumn: 'span 2' }}>
                  <label className={styles.label}>Contact Information</label>
                  <div className={styles.fieldWrapper}>
                    <Mail size={16} className={styles.fieldIcon} />
                    <input 
                      type="text" 
                      className={styles.input}
                      placeholder="e.g. email@domain.com or Phone Number"
                      value={editContact}
                      onChange={(e) => setEditContact(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className={styles.modalFooter} style={{ marginTop: 24, padding: 0 }}>
                <button 
                  type="button" 
                  className={styles.btnDanger}
                  style={{ marginRight: 'auto' }}
                  onClick={() => {
                    setIsEditOpen(false);
                    handleOpenDelete(selectedStudent);
                  }}
                >
                  <Trash2 size={16} />
                  <span>Delete Student</span>
                </button>
                <button 
                  type="button" 
                  className={styles.btnSecondary} 
                  onClick={() => setIsEditOpen(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className={styles.btnPrimary}
                  disabled={loading}
                >
                  <Save size={16} />
                  <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. CONFIRM STUDENT DELETION MODAL */}
      {isDeleteOpen && selectedStudent && (
        <div className={styles.modalOverlay} onClick={() => setIsDeleteOpen(false)}>
          <div className={`glass-panel ${styles.modalCard} ${styles.deleteModal}`} onClick={(e) => e.stopPropagation()}>
            <div className={styles.deleteAlertHeader}>
              <AlertTriangle size={32} className={styles.deleteAlertIcon} />
              <h3 className={styles.modalTitle}>Confirm Permanent Deletion</h3>
            </div>
            
            <div className={styles.studentCell} style={{ margin: '16px 0', padding: '12px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)' }}>
              <Avatar name={selectedStudent.name} photoUrl={selectedStudent.photoUrl} size="md" />
              <div className={styles.studentMeta}>
                <span className={styles.studentName}>{selectedStudent.name}</span>
                <span className={styles.monoCell} style={{ fontSize: '0.8rem' }}>{selectedStudent.rollNumber}</span>
              </div>
            </div>

            <p className={styles.deleteDesc} style={{ margin: '0 0 24px 0', fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Are you sure you want to permanently delete this student and all associated attendance records? This action cannot be undone.
            </p>

            <div className={styles.modalFooter} style={{ padding: 0 }}>
              <button 
                className={styles.btnSecondary} 
                onClick={() => setIsDeleteOpen(false)}
              >
                Cancel
              </button>
              <button 
                className={styles.btnDanger}
                onClick={handleDeleteStudent}
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageStudents;

/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance-backend/src/models/Student.js */
import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Student name is required'],
    trim: true
  },
  rollNumber: {
    type: String,
    required: [true, 'Roll number is required'],
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true
  },
  semester: {
    type: String,
    required: [true, 'Semester is required'],
    trim: true
  },
  photoUrl: {
    type: String,
    default: '' // Base64 encoding or fallback initials
  },
  contactInfo: {
    type: String,
    default: ''
  },
  regDate: {
    type: String,
    default: () => new Date().toISOString().split('T')[0]
  },
  faceDescriptor: {
    type: [Number],
    default: [],
    select: false // Never expose raw biometric descriptors in standard student queries
  },
  faceEnrolled: {
    type: Boolean,
    default: false
  },
  faceEnrollmentStatus: {
    type: String,
    enum: ['pending', 'enrolled', 'missing_photo', 'no_face_detected', 'invalid_photo'],
    default: 'pending'
  },
  faceEnrollmentMessage: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

const Student = mongoose.model('Student', studentSchema);
export default Student;

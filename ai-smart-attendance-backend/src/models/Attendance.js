/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance-backend/src/models/Attendance.js */
import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: [true, 'Student reference is required']
  },
  date: {
    type: String,
    required: [true, 'Date (YYYY-MM-DD) is required'],
    index: true
  },
  timeIn: {
    type: String,
    required: [true, 'Time In is required']
  },
  status: {
    type: String,
    required: [true, 'Status is required'],
    enum: ['Present', 'Absent', 'Late'],
    default: 'Present'
  },
  studentName: {
    type: String,
    trim: true
  },
  rollNumber: {
    type: String,
    trim: true
  },
  recognitionMethod: {
    type: String,
    enum: ['Face Recognition', 'Manual'],
    default: 'Manual'
  },
  matchConfidence: {
    type: Number,
    default: null
  }
}, {
  timestamps: true
});

// Compound index to guarantee uniqueness of student + date records
attendanceSchema.index({ student: 1, date: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;

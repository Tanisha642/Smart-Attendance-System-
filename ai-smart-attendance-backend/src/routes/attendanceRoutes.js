/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance-backend/src/routes/attendanceRoutes.js */
import express from 'express';
import { 
  markAttendance, 
  markAttendanceBulk,
  recognizeAndMarkAttendance,
  getAttendanceRecords, 
  getStudentHistory, 
  getDashboardStats, 
  getReportsSummary 
} from '../controllers/attendanceController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Secure all attendance endpoints

router.post('/', markAttendance);
router.post('/bulk', markAttendanceBulk);
router.post('/recognize', recognizeAndMarkAttendance);
router.get('/', getAttendanceRecords);
router.get('/student/:studentId', getStudentHistory);
router.get('/dashboard-stats', getDashboardStats);
router.get('/reports-summary', getReportsSummary);

export default router;

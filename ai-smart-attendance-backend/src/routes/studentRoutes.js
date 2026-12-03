/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance-backend/src/routes/studentRoutes.js */
import express from 'express';
import { 
  registerStudent, 
  getStudents, 
  updateStudent, 
  updateStudentFaceEnrollment,
  deleteStudent 
} from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Secure all student endpoints

router.post('/', registerStudent);
router.get('/', getStudents);
router.put('/:id/face-enrollment', updateStudentFaceEnrollment);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);

export default router;

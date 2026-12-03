/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance-backend/src/controllers/studentController.js */
import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';

const isValidDescriptor = (descriptor) => {
  return (
    Array.isArray(descriptor) &&
    descriptor.length === 128 &&
    descriptor.every((val) => typeof val === 'number' && Number.isFinite(val))
  );
};

// @desc    Register a new student
// @route   POST /api/students
// @access  Private
export const registerStudent = async (req, res, next) => {
  try {
    const {
      name,
      rollNumber,
      department,
      semester,
      photoUrl,
      contactInfo,
      faceDescriptor,
      faceEnrollmentStatus,
      faceEnrollmentMessage
    } = req.body;

    if (!name || !rollNumber || !department || !semester) {
      res.status(400);
      throw new Error('Please provide name, rollNumber, department, and semester');
    }

    // Check duplicate roll number
    const duplicate = await Student.findOne({ rollNumber: rollNumber.toUpperCase() });
    if (duplicate) {
      res.status(400);
      throw new Error(`Student with Roll Number '${rollNumber.toUpperCase()}' is already registered`);
    }

    const hasPhoto = Boolean(photoUrl && photoUrl.trim() !== '');
    const validDescriptor = hasPhoto && isValidDescriptor(faceDescriptor);

    let enrollmentStatus = 'pending';
    let enrollmentMessage = '';
    if (!hasPhoto) {
      enrollmentStatus = 'missing_photo';
      enrollmentMessage = 'No profile photo uploaded';
    } else if (validDescriptor) {
      enrollmentStatus = 'enrolled';
      enrollmentMessage = 'Facial biometric descriptor enrolled';
    } else if (faceEnrollmentStatus && ['no_face_detected', 'invalid_photo'].includes(faceEnrollmentStatus)) {
      enrollmentStatus = faceEnrollmentStatus;
      enrollmentMessage = faceEnrollmentMessage || 'Photo could not be enrolled for face recognition';
    }

    const student = await Student.create({
      name,
      rollNumber: rollNumber.toUpperCase(),
      department,
      semester,
      photoUrl: photoUrl || '',
      contactInfo: contactInfo || '',
      faceDescriptor: validDescriptor ? faceDescriptor : [],
      faceEnrolled: validDescriptor,
      faceEnrollmentStatus: enrollmentStatus,
      faceEnrollmentMessage: enrollmentMessage
    });

    const sanitized = student.toObject();
    delete sanitized.faceDescriptor;

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      data: sanitized
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students (with search and department filter)
// @route   GET /api/students
// @access  Private
export const getStudents = async (req, res, next) => {
  try {
    const { search, department, semester } = req.query;
    let query = {};

    // Apply filters if present
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } }
      ];
    }
    if (department) {
      query.department = department;
    }
    if (semester) {
      query.semester = semester;
    }

    const students = await Student.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a student
// @route   PUT /api/students/:id
// @access  Private
export const updateStudent = async (req, res, next) => {
  try {
    const {
      name,
      rollNumber,
      department,
      semester,
      photoUrl,
      contactInfo,
      faceDescriptor,
      faceEnrollmentStatus,
      faceEnrollmentMessage
    } = req.body;

    const student = await Student.findById(req.params.id);
    if (!student) {
      res.status(404);
      throw new Error('Student not found');
    }

    // Check duplicate roll number if roll number changed
    if (rollNumber && rollNumber.toUpperCase() !== student.rollNumber) {
      const duplicate = await Student.findOne({ rollNumber: rollNumber.toUpperCase() });
      if (duplicate) {
        res.status(400);
        throw new Error(`Roll Number '${rollNumber.toUpperCase()}' is already registered to another student`);
      }
      student.rollNumber = rollNumber.toUpperCase();
    }

    if (name) student.name = name;
    if (department) student.department = department;
    if (semester) student.semester = semester;
    if (contactInfo !== undefined) student.contactInfo = contactInfo;

    const photoChanged = photoUrl !== undefined && photoUrl !== student.photoUrl;
    if (photoUrl !== undefined) {
      student.photoUrl = photoUrl;
    }

    if (!student.photoUrl || student.photoUrl.trim() === '') {
      student.faceDescriptor = [];
      student.faceEnrolled = false;
      student.faceEnrollmentStatus = 'missing_photo';
      student.faceEnrollmentMessage = 'No profile photo uploaded';
    } else if (isValidDescriptor(faceDescriptor)) {
      student.faceDescriptor = faceDescriptor;
      student.faceEnrolled = true;
      student.faceEnrollmentStatus = 'enrolled';
      student.faceEnrollmentMessage = 'Facial biometric descriptor enrolled';
    } else if (faceEnrollmentStatus && ['no_face_detected', 'invalid_photo'].includes(faceEnrollmentStatus)) {
      student.faceDescriptor = [];
      student.faceEnrolled = false;
      student.faceEnrollmentStatus = faceEnrollmentStatus;
      student.faceEnrollmentMessage = faceEnrollmentMessage || 'Photo could not be enrolled for face recognition';
    } else if (photoChanged) {
      student.faceDescriptor = [];
      student.faceEnrolled = false;
      student.faceEnrollmentStatus = 'pending';
      student.faceEnrollmentMessage = 'Photo updated; awaiting biometric descriptor extraction';
    }

    const updatedStudent = await student.save();
    const sanitized = updatedStudent.toObject();
    delete sanitized.faceDescriptor;

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: sanitized
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Safely update ONLY biometric face descriptor/status for an existing student
// @route   PUT /api/students/:id/face-enrollment
// @access  Private
export const updateStudentFaceEnrollment = async (req, res, next) => {
  try {
    const { faceDescriptor, faceEnrollmentStatus, faceEnrollmentMessage } = req.body;

    const student = await Student.findById(req.params.id);
    if (!student) {
      res.status(404);
      throw new Error('Student not found');
    }

    if (!student.photoUrl || student.photoUrl.trim() === '') {
      student.faceDescriptor = [];
      student.faceEnrolled = false;
      student.faceEnrollmentStatus = 'missing_photo';
      student.faceEnrollmentMessage = 'Student profile photo is missing';
    } else if (isValidDescriptor(faceDescriptor)) {
      student.faceDescriptor = faceDescriptor;
      student.faceEnrolled = true;
      student.faceEnrollmentStatus = 'enrolled';
      student.faceEnrollmentMessage = 'Face descriptor generated from registered student photo';
    } else if (['no_face_detected', 'invalid_photo', 'missing_photo'].includes(faceEnrollmentStatus)) {
      student.faceDescriptor = [];
      student.faceEnrolled = false;
      student.faceEnrollmentStatus = faceEnrollmentStatus;
      student.faceEnrollmentMessage = faceEnrollmentMessage || 'No detectable face found in student photo';
    } else {
      res.status(400);
      throw new Error('Invalid face descriptor payload. Expected 128-dimensional numeric vector or explicit failure status.');
    }

    const saved = await student.save();
    const sanitized = saved.toObject();
    delete sanitized.faceDescriptor;

    res.status(200).json({
      success: true,
      message: saved.faceEnrolled
        ? `Biometric face descriptor enrolled for ${saved.name}`
        : `Enrollment status updated for ${saved.name}: ${saved.faceEnrollmentStatus}`,
      data: sanitized
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a student & cascade delete attendance history
// @route   DELETE /api/students/:id
// @access  Private
export const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      res.status(404);
      throw new Error('Student not found');
    }

    // Cascade delete attendance logs for this student
    await Attendance.deleteMany({ student: student._id });

    // Delete the student profile
    await Student.deleteOne({ _id: student._id });

    res.status(200).json({
      success: true,
      message: 'Student and associated attendance records deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

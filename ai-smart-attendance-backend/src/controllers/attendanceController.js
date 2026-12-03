/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance-backend/src/controllers/attendanceController.js */
import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';

const computeEuclideanDistance = (d1, d2) => {
  if (!Array.isArray(d1) || !Array.isArray(d2) || d1.length !== 128 || d2.length !== 128) {
    return Infinity;
  }
  let sumSq = 0;
  for (let i = 0; i < 128; i++) {
    const diff = d1[i] - d2[i];
    sumSq += diff * diff;
  }
  return Math.sqrt(sumSq);
};

const distanceToConfidence = (distance) => {
  if (!Number.isFinite(distance)) return 0;
  const raw = (1 - (distance * distance) / 2) * 100;
  return Math.round(Math.max(0, Math.min(100, raw)) * 10) / 10;
};

// @desc    Mark attendance for a student
// @route   POST /api/attendance
// @access  Private
export const markAttendance = async (req, res, next) => {
  try {
    const { studentId, status, date, timeIn, recognitionMethod, matchConfidence } = req.body;

    if (!studentId) {
      res.status(400);
      throw new Error('Please provide studentId');
    }

    // Verify student exists
    const studentExists = await Student.findById(studentId);
    if (!studentExists) {
      res.status(404);
      throw new Error('Student not found');
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const targetDate = date || todayStr;
    
    // Check if duplicate entry exists for this date
    const duplicate = await Attendance.findOne({ student: studentId, date: targetDate });
    if (duplicate) {
      res.status(400);
      throw new Error(`Attendance for student '${studentExists.name}' is already recorded for ${targetDate}`);
    }

    const defaultTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const logTime = timeIn || defaultTime;
    const logStatus = status || 'Present';
    const method = recognitionMethod === 'Face Recognition' ? 'Face Recognition' : 'Manual';

    const record = await Attendance.create({
      student: studentId,
      studentName: studentExists.name,
      rollNumber: studentExists.rollNumber,
      date: targetDate,
      timeIn: logTime,
      status: logStatus,
      recognitionMethod: method,
      matchConfidence: typeof matchConfidence === 'number' ? matchConfidence : null
    });

    const populatedRecord = await record.populate('student');

    res.status(201).json({
      success: true,
      message: `Successfully marked ${studentExists.name} as ${logStatus}`,
      data: populatedRecord
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Recognize detected face descriptors against enrolled DB students and mark Present
// @route   POST /api/attendance/recognize
// @access  Private
export const recognizeAndMarkAttendance = async (req, res, next) => {
  try {
    const { faces, distanceThreshold = 0.55, autoMark = true, date, timeIn } = req.body;

    if (!Array.isArray(faces) || faces.length === 0) {
      res.status(400);
      throw new Error('Please provide non-empty faces array with 128-D descriptors');
    }

    const parsedThreshold = Number(distanceThreshold);
    const threshold = Number.isFinite(parsedThreshold)
      ? Math.max(0.3, Math.min(0.7, parsedThreshold))
      : 0.55;

    // Load only enrolled students with stored descriptors from MongoDB
    const enrolledStudents = await Student.find({
      faceEnrolled: true,
      'faceDescriptor.0': { $exists: true }
    }).select('+faceDescriptor');

    const todayStr = date || new Date().toISOString().split('T')[0];
    const logTime = timeIn || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const results = [];
    const seenStudentIds = new Set();

    for (const faceItem of faces) {
      const descriptor = faceItem?.descriptor;
      const box = faceItem?.box || null;

      if (
        !Array.isArray(descriptor) ||
        descriptor.length !== 128 ||
        !descriptor.every((v) => typeof v === 'number' && Number.isFinite(v))
      ) {
        results.push({
          box,
          matched: false,
          label: 'Unknown Student',
          error: 'Invalid face descriptor'
        });
        continue;
      }

      if (enrolledStudents.length === 0) {
        results.push({
          box,
          matched: false,
          label: 'Unknown Student',
          distance: null,
          confidence: 0
        });
        continue;
      }

      let bestStudent = null;
      let bestDistance = Infinity;

      for (const candidate of enrolledStudents) {
        const dist = computeEuclideanDistance(descriptor, candidate.faceDescriptor);
        if (dist < bestDistance) {
          bestDistance = dist;
          bestStudent = candidate;
        }
      }

      const confidence = distanceToConfidence(bestDistance);

      if (!bestStudent || bestDistance > threshold) {
        results.push({
          box,
          matched: false,
          label: 'Unknown Student',
          distance: Number.isFinite(bestDistance) ? Math.round(bestDistance * 1000) / 1000 : null,
          confidence
        });
        continue;
      }

      const studentIdStr = String(bestStudent._id);
      const studentSummary = {
        _id: bestStudent._id,
        id: studentIdStr,
        name: bestStudent.name,
        rollNumber: bestStudent.rollNumber,
        department: bestStudent.department,
        semester: bestStudent.semester,
        photoUrl: bestStudent.photoUrl
      };

      if (!autoMark || seenStudentIds.has(studentIdStr)) {
        results.push({
          box,
          matched: true,
          student: studentSummary,
          confidence,
          distance: Math.round(bestDistance * 1000) / 1000,
          attendanceSaved: false,
          alreadyMarked: seenStudentIds.has(studentIdStr),
          message: seenStudentIds.has(studentIdStr) ? 'Already detected in current frame' : 'Match verified'
        });
        continue;
      }

      seenStudentIds.add(studentIdStr);

      try {
        const existingLog = await Attendance.findOne({ student: bestStudent._id, date: todayStr }).populate('student');
        if (existingLog) {
          results.push({
            box,
            matched: true,
            student: studentSummary,
            confidence,
            distance: Math.round(bestDistance * 1000) / 1000,
            attendanceSaved: false,
            alreadyMarked: true,
            message: `Attendance already marked today (${existingLog.status})`,
            attendance: existingLog
          });
          continue;
        }

        const record = await Attendance.create({
          student: bestStudent._id,
          studentName: bestStudent.name,
          rollNumber: bestStudent.rollNumber,
          date: todayStr,
          timeIn: logTime,
          status: 'Present',
          recognitionMethod: 'Face Recognition',
          matchConfidence: confidence
        });

        const populatedRecord = await record.populate('student');

        results.push({
          box,
          matched: true,
          student: studentSummary,
          confidence,
          distance: Math.round(bestDistance * 1000) / 1000,
          attendanceSaved: true,
          alreadyMarked: false,
          message: `Marked Present for ${bestStudent.name} (${bestStudent.rollNumber})`,
          attendance: populatedRecord
        });
      } catch (saveErr) {
        if (saveErr.code === 11000) {
          const existing = await Attendance.findOne({ student: bestStudent._id, date: todayStr }).populate('student');
          results.push({
            box,
            matched: true,
            student: studentSummary,
            confidence,
            distance: Math.round(bestDistance * 1000) / 1000,
            attendanceSaved: false,
            alreadyMarked: true,
            message: `Attendance already marked today`,
            attendance: existing
          });
        } else {
          results.push({
            box,
            matched: true,
            student: studentSummary,
            confidence,
            distance: Math.round(bestDistance * 1000) / 1000,
            attendanceSaved: false,
            alreadyMarked: false,
            saveError: saveErr.message || 'Failed to save attendance in MongoDB'
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      enrolledCount: enrolledStudents.length,
      threshold,
      results
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all attendance records (with filters)
// @route   GET /api/attendance
// @access  Private
export const getAttendanceRecords = async (req, res, next) => {
  try {
    const { date, department, status, search } = req.query;
    
    // We fetch all attendance, and populate student details
    let query = {};
    if (date) {
      query.date = date;
    }
    if (status) {
      query.status = status;
    }

    let records = await Attendance.find(query)
      .populate('student')
      .sort({ date: -1, createdAt: -1 });

    // Filter by student fields (department, name/rollNumber search) in code since MongoDB doesn't join natively without complex aggregates
    if (department || search) {
      records = records.filter(record => {
        if (!record.student) return false;
        
        const matchesDept = !department || record.student.department === department;
        
        const matchesSearch = !search || 
          record.student.name.toLowerCase().includes(search.toLowerCase()) ||
          record.student.rollNumber.toLowerCase().includes(search.toLowerCase());
          
        return matchesDept && matchesSearch;
      });
    }

    res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a student's entire attendance history
// @route   GET /api/attendance/student/:studentId
// @access  Private
export const getStudentHistory = async (req, res, next) => {
  try {
    const studentId = req.params.studentId;

    const student = await Student.findById(studentId);
    if (!student) {
      res.status(404);
      throw new Error('Student not found');
    }

    const records = await Attendance.find({ student: studentId }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      student,
      count: records.length,
      data: records
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard metrics for TODAY
// @route   GET /api/attendance/dashboard-stats
// @access  Private
export const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    const totalStudents = await Student.countDocuments({});
    
    // Find all checks today
    const todayLogs = await Attendance.find({ date: today });
    const presentToday = todayLogs.filter(log => log.status === 'Present' || log.status === 'Late').length;
    const absentToday = Math.max(0, totalStudents - presentToday);
    
    const attendanceRate = totalStudents > 0 
      ? Math.round((presentToday / totalStudents) * 100) 
      : 0;

    // Fetch the 5 latest logs for recent activity feed
    const recentLogs = await Attendance.find({})
      .populate('student')
      .sort({ date: -1, createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        presentToday,
        absentToday,
        attendanceRate,
        recentLogs
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reports, analytics summary, and defaulter list
// @route   GET /api/attendance/reports-summary
// @access  Private
export const getReportsSummary = async (req, res, next) => {
  try {
    const students = await Student.find({});
    
    // Get unique dates
    const uniqueDates = await Attendance.distinct('date');
    const totalSessions = uniqueDates.length;

    // Calculate overall stats
    const totalPresentLogs = await Attendance.countDocuments({ status: { $in: ['Present', 'Late'] } });
    const potentialSlots = students.length * totalSessions;
    const overallRate = potentialSlots > 0 
      ? Math.round((totalPresentLogs / potentialSlots) * 100) 
      : 0;

    // Get unique departments present in student collection
    const departments = await Student.distinct('department');
    
    // Compile department summary
    const departmentStats = await Promise.all(
      departments.map(async (dept) => {
        const deptStudents = await Student.find({ department: dept });
        const studentCount = deptStudents.length;

        if (studentCount === 0) {
          return { department: dept, studentCount: 0, presentCount: 0, rate: 0 };
        }

        const studentIds = deptStudents.map(s => s._id);
        const presentCount = await Attendance.countDocuments({
          student: { $in: studentIds },
          status: { $in: ['Present', 'Late'] }
        });

        const deptSlots = studentCount * totalSessions;
        const rate = deptSlots > 0 ? Math.round((presentCount / deptSlots) * 100) : 0;

        return {
          department: dept,
          studentCount,
          presentCount,
          totalSlots: deptSlots,
          rate
        };
      })
    );

    // Compile Defaulter list (rate < 75%)
    let defaulterList = [];
    if (totalSessions > 0) {
      defaulterList = await Promise.all(
        students.map(async (student) => {
          const presentCount = await Attendance.countDocuments({
            student: student._id,
            status: { $in: ['Present', 'Late'] }
          });
          const rate = Math.round((presentCount / totalSessions) * 100);
          return {
            _id: student._id,
            name: student.name,
            rollNumber: student.rollNumber,
            department: student.department,
            photoUrl: student.photoUrl,
            rate
          };
        })
      );
      // Filter defaulters
      defaulterList = defaulterList.filter(s => s.rate < 75).sort((a, b) => a.rate - b.rate);
    }

    res.status(200).json({
      success: true,
      data: {
        totalSessions,
        overallRate,
        departmentStats: departmentStats.filter(d => d.studentCount > 0),
        defaulterList
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark attendance in bulk (for manual attendance mode)
// @route   POST /api/attendance/bulk
// @access  Private
export const markAttendanceBulk = async (req, res, next) => {
  try {
    const { date, records } = req.body;

    if (!records || !Array.isArray(records) || records.length === 0) {
      res.status(400);
      throw new Error('Please provide records array');
    }

    const targetDate = date || new Date().toISOString().split('T')[0];
    const defaultTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const results = [];
    for (const record of records) {
      const { studentId, status, timeIn } = record;
      if (!studentId || !status) continue;

      const studentDoc = await Student.findById(studentId).select('name rollNumber');
      const logTime = timeIn || defaultTime;

      // Upsert the record for the student and date
      const recordDoc = await Attendance.findOneAndUpdate(
        { student: studentId, date: targetDate },
        {
          status,
          timeIn: logTime,
          recognitionMethod: 'Manual',
          ...(studentDoc ? { studentName: studentDoc.name, rollNumber: studentDoc.rollNumber } : {})
        },
        { new: true, upsert: true }
      );
      results.push(recordDoc);
    }

    res.status(201).json({
      success: true,
      message: `Successfully saved ${results.length} attendance records`,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

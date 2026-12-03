/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/data/mockData.js */

export const DEPARTMENTS = [
  "Computer Science",
  "Information Technology",
  "Electronics & Communication",
  "Electrical & Electronics",
  "Mechanical Engineering",
  "Civil Engineering"
];

export const SEMESTERS = [
  "Semester 1",
  "Semester 2",
  "Semester 3",
  "Semester 4",
  "Semester 5",
  "Semester 6",
  "Semester 7",
  "Semester 8"
];

export const MOCK_STUDENTS = [
  {
    id: "stu_101",
    name: "Aarav Sharma",
    rollNumber: "CS2023001",
    department: "Computer Science",
    semester: "Semester 6",
    photoUrl: "",
    regDate: "2026-01-15"
  },
  {
    id: "stu_102",
    name: "Aditi Rao",
    rollNumber: "CS2023002",
    department: "Computer Science",
    semester: "Semester 6",
    photoUrl: "",
    regDate: "2026-01-16"
  },
  {
    id: "stu_103",
    name: "Rohan Verma",
    rollNumber: "IT2023045",
    department: "Information Technology",
    semester: "Semester 4",
    photoUrl: "",
    regDate: "2026-01-18"
  },
  {
    id: "stu_104",
    name: "Diya Patel",
    rollNumber: "EC2023012",
    department: "Electronics & Communication",
    semester: "Semester 8",
    photoUrl: "",
    regDate: "2026-01-20"
  },
  {
    id: "stu_105",
    name: "Kabir Mehta",
    rollNumber: "ME2023089",
    department: "Mechanical Engineering",
    semester: "Semester 6",
    photoUrl: "",
    regDate: "2026-02-02"
  },
  {
    id: "stu_106",
    name: "Ishaan Malhotra",
    rollNumber: "CS2023019",
    department: "Computer Science",
    semester: "Semester 6",
    photoUrl: "",
    regDate: "2026-02-05"
  },
  {
    id: "stu_107",
    name: "Ananya Sen",
    rollNumber: "EE2023034",
    department: "Electrical & Electronics",
    semester: "Semester 2",
    photoUrl: "",
    regDate: "2026-02-10"
  },
  {
    id: "stu_108",
    name: "Arjun Das",
    rollNumber: "CV2023015",
    department: "Civil Engineering",
    semester: "Semester 4",
    photoUrl: "",
    regDate: "2026-02-12"
  }
];

// Initial Attendance Logs for the past few days
export const MOCK_ATTENDANCE_LOGS = [
  // 2026-06-01
  { id: "log_001", studentId: "stu_101", date: "2026-06-01", timeIn: "08:55 AM", status: "Present" },
  { id: "log_002", studentId: "stu_102", date: "2026-06-01", timeIn: "08:58 AM", status: "Present" },
  { id: "log_003", studentId: "stu_103", date: "2026-06-01", timeIn: "09:12 AM", status: "Late" },
  { id: "log_004", studentId: "stu_104", date: "2026-06-01", timeIn: "08:48 AM", status: "Present" },
  { id: "log_005", studentId: "stu_105", date: "2026-06-01", timeIn: "09:05 AM", status: "Present" },
  { id: "log_006", studentId: "stu_106", date: "2026-06-01", timeIn: "08:50 AM", status: "Present" },
  { id: "log_007", studentId: "stu_107", date: "2026-06-01", timeIn: "—", status: "Absent" },
  { id: "log_008", studentId: "stu_108", date: "2026-06-01", timeIn: "08:59 AM", status: "Present" },

  // 2026-06-02
  { id: "log_011", studentId: "stu_101", date: "2026-06-02", timeIn: "08:52 AM", status: "Present" },
  { id: "log_012", studentId: "stu_102", date: "2026-06-02", timeIn: "08:54 AM", status: "Present" },
  { id: "log_013", studentId: "stu_103", date: "2026-06-02", timeIn: "—", status: "Absent" },
  { id: "log_014", studentId: "stu_104", date: "2026-06-02", timeIn: "08:50 AM", status: "Present" },
  { id: "log_015", studentId: "stu_105", date: "2026-06-02", timeIn: "09:15 AM", status: "Late" },
  { id: "log_016", studentId: "stu_106", date: "2026-06-02", timeIn: "08:55 AM", status: "Present" },
  { id: "log_017", studentId: "stu_107", date: "2026-06-02", timeIn: "08:58 AM", status: "Present" },
  { id: "log_018", studentId: "stu_108", date: "2026-06-02", timeIn: "—", status: "Absent" },

  // 2026-06-03
  { id: "log_021", studentId: "stu_101", date: "2026-06-03", timeIn: "—", status: "Absent" },
  { id: "log_022", studentId: "stu_102", date: "2026-06-03", timeIn: "08:56 AM", status: "Present" },
  { id: "log_023", studentId: "stu_103", date: "2026-06-03", timeIn: "08:59 AM", status: "Present" },
  { id: "log_024", studentId: "stu_104", date: "2026-06-03", timeIn: "08:51 AM", status: "Present" },
  { id: "log_025", studentId: "stu_105", date: "2026-06-03", timeIn: "08:55 AM", status: "Present" },
  { id: "log_026", studentId: "stu_106", date: "2026-06-03", timeIn: "08:49 AM", status: "Present" },
  { id: "log_027", studentId: "stu_107", date: "2026-06-03", timeIn: "09:02 AM", status: "Present" },
  { id: "log_028", studentId: "stu_108", date: "2026-06-03", timeIn: "09:08 AM", status: "Late" },

  // 2026-06-04
  { id: "log_031", studentId: "stu_101", date: "2026-06-04", timeIn: "08:50 AM", status: "Present" },
  { id: "log_032", studentId: "stu_102", date: "2026-06-04", timeIn: "08:53 AM", status: "Present" },
  { id: "log_033", studentId: "stu_103", date: "2026-06-04", timeIn: "09:10 AM", status: "Late" },
  { id: "log_034", studentId: "stu_104", date: "2026-06-04", timeIn: "—", status: "Absent" },
  { id: "log_035", studentId: "stu_105", date: "2026-06-04", timeIn: "08:52 AM", status: "Present" },
  { id: "log_036", studentId: "stu_106", date: "2026-06-04", timeIn: "08:58 AM", status: "Present" },
  { id: "log_037", studentId: "stu_107", date: "2026-06-04", timeIn: "08:55 AM", status: "Present" },
  { id: "log_038", studentId: "stu_108", date: "2026-06-04", timeIn: "08:57 AM", status: "Present" },

  // 2026-06-05 (Today)
  { id: "log_041", studentId: "stu_101", date: "2026-06-05", timeIn: "08:48 AM", status: "Present" },
  { id: "log_042", studentId: "stu_102", date: "2026-06-05", timeIn: "08:51 AM", status: "Present" },
  { id: "log_043", studentId: "stu_103", date: "2026-06-05", timeIn: "08:55 AM", status: "Present" },
  { id: "log_044", studentId: "stu_104", date: "2026-06-05", timeIn: "08:59 AM", status: "Present" },
  { id: "log_045", studentId: "stu_105", date: "2026-06-05", timeIn: "—", status: "Absent" },
  { id: "log_046", studentId: "stu_106", date: "2026-06-05", timeIn: "08:50 AM", status: "Present" },
  { id: "log_047", studentId: "stu_107", date: "2026-06-05", timeIn: "—", status: "Absent" }
  // Student 108 CV2023015 not yet checked-in or absent (defaults to Absent in statistics if date matches but no log, or marked explicitly)
];

export const MOCK_USER = {
  username: "admin",
  name: "Dr. Rajesh Kumar",
  role: "Administrator",
  email: "rajesh.kumar@university.edu",
  avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80"
};

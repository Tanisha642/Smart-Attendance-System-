/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance-backend/src/seed.js */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Student from './models/Student.js';
import Attendance from './models/Attendance.js';

// Configuration seed dataset
const SEED_USER = {
  username: "abcd",
  password: "eight123", // Will be hashed automatically by Mongoose pre-save hook
  name: "Class Coordinator",
  role: "Administrator",
  email: "coordinator@university.edu",
  avatarUrl: ""
};

const INDIAN_FIRST_NAMES = [
  "Aarav", "Aditi", "Rohan", "Diya", "Kabir", "Ishaan", "Ananya", "Arjun", "Neha", "Rahul",
  "Priya", "Amit", "Siddharth", "Kavya", "Dev", "Riya", "Vikram", "Shreya", "Aman", "Tanisha",
  "Varun", "Sneha", "Yash", "Pooja", "Karan", "Divya", "Meera", "Sanjay", "Kiran", "Aditya",
  "Tanvi", "Pranav", "Anjali", "Harsh", "Nisha", "Swati", "Raj", "Geeta", "Vivek",
  "Sunita", "Deepak", "Komal", "Manish", "Preeti", "Sandeep", "Jyoti", "Alok", "Asha", "Gaurav",
  "Megha", "Nikhil", "Priyanka", "Rishabh", "Shalini", "Tarun", "Kriti", "Akash", "Ritu", "Sameer",
  "Kunal", "Meenakshi", "Ajay", "Rekha", "Suresh", "Ramesh", "Vijay", "Lata", "Anil", "Meena",
  "Sunil", "Aarti", "Rajesh", "Vinay", "Bhawna", "Mohit", "Rashmi", "Puneet", "Poonam"
];

const INDIAN_LAST_NAMES = [
  "Sharma", "Rao", "Verma", "Patel", "Mehta", "Malhotra", "Sen", "Das", "Kumar", "Singh",
  "Joshi", "Gupta", "Nair", "Reddy", "Choudhury", "Iyer", "Banerjee", "Mishra", "Bose", "Trivedi",
  "Shah", "Kapoor", "Bahl", "Chawla", "Grover", "Kohli", "Pillai", "Roy", "Menon", "Deshmukh",
  "Kulkarni", "Pande", "Jha", "Dubey", "Sinha", "Prasad", "Gill", "Dhillon", "Sodhi", "Bhat",
  "Saxena", "Pandey", "Chatterjee", "Mukherjee", "Dutta", "Nandi", "Mitra", "Sarkar", "Ghoshal"
];

const DEPARTMENTS = [
  "Computer Science",
  "Information Technology",
  "Electronics & Communication",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical & Electronics"
];

const SEMESTERS = [
  "Semester 2",
  "Semester 4",
  "Semester 6",
  "Semester 8"
];

// Programmatically generate 120 students
const SEED_STUDENTS = [];
const nameSet = new Set();

const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

for (let i = 1; i <= 120; i++) {
  let firstName = randomItem(INDIAN_FIRST_NAMES);
  let lastName = randomItem(INDIAN_LAST_NAMES);
  let fullName = `${firstName} ${lastName}`;
  
  // Ensure names are unique in the seeded database
  while (nameSet.has(fullName)) {
    firstName = randomItem(INDIAN_FIRST_NAMES);
    lastName = randomItem(INDIAN_LAST_NAMES);
    fullName = `${firstName} ${lastName}`;
  }
  nameSet.add(fullName);
  
  const dept = randomItem(DEPARTMENTS);
  const sem = randomItem(SEMESTERS);
  
  // Dynamic Roll Number depending on Department Code
  let deptCode = "CS";
  if (dept === "Information Technology") deptCode = "IT";
  else if (dept === "Electronics & Communication") deptCode = "EC";
  else if (dept === "Mechanical Engineering") deptCode = "ME";
  else if (dept === "Civil Engineering") deptCode = "CV";
  else if (dept === "Electrical & Electronics") deptCode = "EE";
  
  const rollNumber = `${deptCode}2023${String(i).padStart(3, '0')}`;
  
  SEED_STUDENTS.push({
    id: `stu_${i}`,
    name: fullName,
    rollNumber: rollNumber,
    department: dept,
    semester: sem,
    photoUrl: "" // Empty string results in circular initials avatar
  });
}

// Programmatically generate attendance logs for the 120 students over 5 days
const SEED_ATTENDANCE_LOGS = [];
const dates = ["2026-06-01", "2026-06-02", "2026-06-03", "2026-06-04", "2026-06-05"];

dates.forEach(date => {
  SEED_STUDENTS.forEach(student => {
    const rand = Math.random();
    let status = "Present";
    let timeIn = "";
    
    if (rand < 0.82) {
      status = "Present";
      const min = Math.floor(Math.random() * 15) + 45; // 08:45 AM to 08:59 AM
      timeIn = `08:${min} AM`;
    } else if (rand < 0.94) {
      status = "Late";
      const min = Math.floor(Math.random() * 15); // 09:00 AM to 09:14 AM
      timeIn = `09:${String(min).padStart(2, '0')} AM`;
    } else {
      status = "Absent";
      timeIn = "—";
    }
    
    SEED_ATTENDANCE_LOGS.push({
      studentId: student.id,
      date: date,
      timeIn: timeIn,
      status: status
    });
  });
});

const seedData = async () => {
  try {
    dotenv.config();
    await connectDB();

    console.log('Clearing existing records...');
    await User.deleteMany();
    await Student.deleteMany();
    await Attendance.deleteMany();

    console.log('Seeding admin profile...');
    await User.create(SEED_USER);

    console.log('Seeding student profiles...');
    // We save students and create a map: studentId -> ObjectId
    const idMap = {};
    for (const studentData of SEED_STUDENTS) {
      const { id, ...cleanData } = studentData;
      const createdStudent = await Student.create(cleanData);
      idMap[id] = createdStudent._id;
    }

    console.log('Seeding attendance history logs...');
    const logsToInsert = SEED_ATTENDANCE_LOGS.map(log => {
      const studentObjectId = idMap[log.studentId];
      return {
        student: studentObjectId,
        date: log.date,
        timeIn: log.timeIn,
        status: log.status
      };
    });

    await Attendance.insertMany(logsToInsert);

    console.log('Database Seeding Completed Successfully! 🌱');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding Failed: ${error.message}`);
    process.exit(1);
  }
};

seedData();

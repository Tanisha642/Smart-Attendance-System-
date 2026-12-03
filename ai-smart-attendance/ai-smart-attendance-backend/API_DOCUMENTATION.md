# API Documentation: SystemAttend AI Smart Attendance System Backend

The SystemAttend AI backend is an Express.js REST API using MongoDB and Mongoose. All endpoints (except public authentication routes) are protected by JWT tokens passed in the `Authorization` header.

## Base URL
`http://localhost:5000/api`

---

## 🔐 Authentication Endpoints

All auth payloads and responses are in JSON format.

### 1. Register Administrator (Public)
Creates a new administrator account and returns a session JWT token.

- **URL**: `/auth/register`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "username": "admin",
    "password": "adminpassword",
    "name": "Dr. Rajesh Kumar",
    "email": "rajesh.kumar@university.edu",
    "avatarUrl": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150"
  }
  ```
- **Response (`201 Created`)**:
  ```json
  {
    "success": true,
    "message": "Administrator account registered successfully",
    "data": {
      "_id": "660c1d1a...",
      "username": "admin",
      "name": "Dr. Rajesh Kumar",
      "role": "Administrator",
      "email": "rajesh.kumar@university.edu",
      "avatarUrl": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
      "token": "eyJhbGciOiJIUzI1NiIsIn..."
    }
  }
  ```

### 2. Login Administrator (Public)
Authenticates credentials and returns a session JWT token.

- **URL**: `/auth/login`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "username": "admin",
    "password": "admin"
  }
  ```
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Authentication successful",
    "data": {
      "_id": "660c1d1a...",
      "username": "admin",
      "name": "Dr. Rajesh Kumar",
      "role": "Administrator",
      "email": "rajesh.kumar@university.edu",
      "avatarUrl": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
      "token": "eyJhbGciOiJIUzI1NiIsIn..."
    }
  }
  ```

---

## 👨‍🎓 Student Management Endpoints (Private)

*Requires Header: `Authorization: Bearer <token>`*

### 1. Register Student
Registers a new student profile in the database.

- **URL**: `/students`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "name": "Aman Sharma",
    "rollNumber": "CS2026001",
    "department": "Computer Science",
    "semester": "Semester 6",
    "photoUrl": "data:image/png;base64,iVBORw0KGgoAAA..."
  }
  ```
- **Response (`201 Created`)**:
  ```json
  {
    "success": true,
    "message": "Student registered successfully",
    "data": {
      "_id": "660c2b2a...",
      "name": "Aman Sharma",
      "rollNumber": "CS2026001",
      "department": "Computer Science",
      "semester": "Semester 6",
      "photoUrl": "data:image/png;base64,iVBORw0KGgoAAA...",
      "regDate": "2026-06-06",
      "createdAt": "2026-06-06T17:53:00.000Z",
      "updatedAt": "2026-06-06T17:53:00.000Z"
    }
  }
  ```

### 2. List Registered Students
Fetches all students. Supports search queries and department filters.

- **URL**: `/students`
- **Method**: `GET`
- **Query Parameters**:
  - `search` (optional): Matches name or roll number.
  - `department` (optional): Filter by department.
  - `semester` (optional): Filter by semester.
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "660c2b2a...",
        "name": "Aman Sharma",
        "rollNumber": "CS2026001",
        "department": "Computer Science",
        "semester": "Semester 6",
        "photoUrl": "data:image/png;base64,iVBORw0KGgoAAA...",
        "regDate": "2026-06-06"
      }
    ]
  }
  ```

### 3. Update Student Profile
Updates a registered student profile by ObjectId.

- **URL**: `/students/:id`
- **Method**: `PUT`
- **Request Body**: (all fields optional)
  ```json
  {
    "name": "Aman V. Sharma",
    "semester": "Semester 7"
  }
  ```
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Student updated successfully",
    "data": {
      "_id": "660c2b2a...",
      "name": "Aman V. Sharma",
      "rollNumber": "CS2026001",
      "department": "Computer Science",
      "semester": "Semester 7"
    }
  }
  ```

### 4. Delete Student Profile
Removes a student from database and cascade deletes their attendance history logs.

- **URL**: `/students/:id`
- **Method**: `DELETE`
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Student and associated attendance records deleted successfully"
  }
  ```

---

## 📝 Attendance Registry Endpoints (Private)

*Requires Header: `Authorization: Bearer <token>`*

### 1. Mark Attendance Record
Logs a check-in swipe for a student on a specific date.

- **URL**: `/attendance`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "studentId": "660c2b2a...",
    "status": "Present",
    "date": "2026-06-06",
    "timeIn": "08:50 AM"
  }
  ```
- **Response (`201 Created`)**:
  ```json
  {
    "success": true,
    "message": "Successfully marked Aman V. Sharma as Present",
    "data": {
      "_id": "660c3c3a...",
      "student": {
        "_id": "660c2b2a...",
        "name": "Aman V. Sharma",
        "rollNumber": "CS2026001"
      },
      "date": "2026-06-06",
      "timeIn": "08:50 AM",
      "status": "Present"
    }
  }
  ```

### 2. Query Attendance History logs
Fetches logs. Can be filtered by date, department, status, and search string.

- **URL**: `/attendance`
- **Method**: `GET`
- **Query Parameters**:
  - `date` (optional): Filter check-ins on a calendar day (`YYYY-MM-DD`).
  - `status` (optional): Filter by Present, Late, or Absent.
  - `department` (optional): Filter by student department.
  - `search` (optional): Search student names/roll numbers.
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "660c3c3a...",
        "student": {
          "_id": "660c2b2a...",
          "name": "Aman V. Sharma",
          "rollNumber": "CS2026001",
          "department": "Computer Science"
        },
        "date": "2026-06-06",
        "timeIn": "08:50 AM",
        "status": "Present"
      }
    ]
  }
  ```

### 3. Student Attendance History
Retrieves all past logs for a specific student.

- **URL**: `/attendance/student/:studentId`
- **Method**: `GET`
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "student": {
      "_id": "660c2b2a...",
      "name": "Aman V. Sharma"
    },
    "count": 5,
    "data": [
      { "_id": "660c3c3a...", "date": "2026-06-06", "timeIn": "08:50 AM", "status": "Present" },
      { "_id": "660c4d4b...", "date": "2026-06-05", "timeIn": "08:48 AM", "status": "Present" }
    ]
  }
  ```

### 4. Dashboard Statistics Summary
Fetches real-time counts for the dashboard cards.

- **URL**: `/attendance/dashboard-stats`
- **Method**: `GET`
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "data": {
      "totalStudents": 8,
      "presentToday": 6,
      "absentToday": 2,
      "attendanceRate": 75,
      "recentLogs": [
        {
          "_id": "660c3c3a...",
          "student": { "name": "Aarav Sharma", "rollNumber": "CS2023001" },
          "date": "2026-06-06",
          "timeIn": "08:48 AM",
          "status": "Present"
        }
      ]
    }
  }
  ```

### 5. Reports Summary Sheet
Aggregates department-wise attendance metrics and warning defaulters.

- **URL**: `/attendance/reports-summary`
- **Method**: `GET`
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "data": {
      "totalSessions": 5,
      "overallRate": 85,
      "departmentStats": [
        {
          "department": "Computer Science",
          "studentCount": 3,
          "presentCount": 14,
          "totalSlots": 15,
          "rate": 93
        }
      ],
      "defaulterList": [
        {
          "_id": "660c2b2b...",
          "name": "Arjun Das",
          "rollNumber": "CV2023015",
          "department": "Civil Engineering",
          "rate": 60
        }
      ]
    }
  }
  ```

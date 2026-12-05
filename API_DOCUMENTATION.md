# API Documentation — Student Management REST API

**Base URL (Local Standalone):** `http://localhost:5000`  
**Base URL (Local Full-Stack Dev):** `http://localhost:3000`  
**Base URL (Production):** `https://<your-service-name>.onrender.com`  
**Content Type:** `application/json`

---

## Standard Response Format

### Success Response
```json
{
  "success": true,
  "message": "Descriptive success message",
  "data": {}
}
```

### Error Response
```json
{
  "success": false,
  "message": "Human-readable error description",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

---

## Data Schema (`Student`)

| Field | Type | Required | Unique | Validation Rules |
| :--- | :--- | :--- | :--- | :--- |
| `name` | String | Yes | No | Trimmed, 2–100 characters |
| `rollNumber` | Number | Yes | Yes | Positive integer (`1` to `999999999`) |
| `email` | String | Yes | Yes | Trimmed, lowercase, valid email format, max 150 chars |
| `department` | String | Yes | No | Trimmed, 2–100 characters |
| `year` | String | Yes | No | One of: `First Year`, `Second Year`, `Third Year`, `Fourth Year`, `FE`, `SE`, `TE`, `BE` |
| `division` | String | Yes | No | Trimmed, uppercase, 1–10 characters |
| `phone` | String | Yes | No | Trimmed, 10–15 numeric digits (`/^[0-9]{10,15}$/`) |
| `createdAt` | Date | Auto | No | Managed by Mongoose `timestamps: true` |
| `updatedAt` | Date | Auto | No | Managed by Mongoose `timestamps: true` |

---

## Endpoints

### 1. Health Check
- **Method & URL:** `GET /api/health`
- **Description:** Returns server health, MongoDB Atlas connection state, ISO timestamp, and application version.
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "status": "ok",
    "message": "Student Management API is running",
    "database": "connected",
    "timestamp": "2026-12-05T12:30:00.000Z",
    "version": "1.0.0"
  }
  ```

### 2. Create Student
- **Method & URL:** `POST /api/students`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "name": "Rahul Sharma",
    "rollNumber": 101,
    "email": "rahul@mitaoe.ac.in",
    "department": "Information Technology",
    "year": "Second Year",
    "division": "A",
    "phone": "9876543210"
  }
  ```
- **Responses:**
  - `201 Created`: Returns created student record inside `data`.
  - `400 Bad Request`: Missing fields, invalid email, invalid phone, or invalid data type.
  - `409 Conflict`: Duplicate `email` or duplicate `rollNumber`.
  - `503 Service Unavailable`: MongoDB is not connected.

### 3. Get All Students
- **Method & URL:** `GET /api/students`
- **Supported Query Parameters:**
  - `page` (default `1`, min `1`)
  - `limit` (default `10`, range `1–100`)
  - `search` (matches `name`, `email`, `department`, or exact numeric `rollNumber`)
  - `department` (case-insensitive exact department match)
  - `year` (case-insensitive exact academic year match)
  - `sortBy` (`name`, `rollNumber`, `email`, `department`, `year`, `division`, `createdAt`, `updatedAt`)
  - `order` (`asc` or `desc`, default `desc`)
- **Example:** `GET /api/students?page=1&limit=10&search=Rahul&department=Information%20Technology&year=Second%20Year&sortBy=name&order=asc`
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Students retrieved successfully",
    "count": 1,
    "pagination": {
      "totalRecords": 1,
      "currentPage": 1,
      "totalPages": 1,
      "limit": 10
    },
    "data": []
  }
  ```

### 4. Get Dashboard Statistics
- **Method & URL:** `GET /api/students/stats`
- **Description:** Aggregates total student counts, department distribution, year-wise distribution, 5 recently added students, and recent activity from MongoDB.
- **Success Response (`200 OK`):** Returns `totalStudents`, `departmentCount`, `yearCount`, `departmentStats`, `yearStats`, `recentStudents`, and `recentActivity`.

### 5. Get Student By ID
- **Method & URL:** `GET /api/students/:id`
- **Path Parameter:** `id` — 24-character hexadecimal MongoDB ObjectId.
- **Responses:** `200 OK`, `400 Bad Request` (invalid ObjectId), `404 Not Found` (`"Student not found"`).

### 6. Update Student
- **Method & URL:** `PUT /api/students/:id`
- **Headers:** `Content-Type: application/json`
- **Request Body (partial or full update supported):**
  ```json
  {
    "name": "Rahul Sharma Updated",
    "department": "Computer Science",
    "year": "Third Year",
    "division": "B"
  }
  ```
- **Responses:** `200 OK`, `400 Bad Request` (invalid ID, empty body, or invalid field), `404 Not Found`, `409 Conflict` (email/rollNumber conflict with another student).

### 7. Delete Student
- **Method & URL:** `DELETE /api/students/:id`
- **Responses:** `200 OK` (`"Student deleted successfully"`), `400 Bad Request`, `404 Not Found`.

---

## HTTP Status Code Reference

| Code | Meaning | When Returned |
| :--- | :--- | :--- |
| `200` | OK | Successful `GET`, `PUT`, `DELETE`, or `/api/health` |
| `201` | Created | Student successfully created via `POST /api/students` |
| `400` | Bad Request | Validation failure, malformed JSON, empty update, or invalid ObjectId |
| `403` | Forbidden | Disallowed CORS origin in production |
| `404` | Not Found | Unknown route or non-existent student ID |
| `409` | Conflict | Duplicate `email` or `rollNumber` |
| `413` | Payload Too Large | Request body exceeds `10KB` limit |
| `429` | Too Many Requests | Rate limit exceeded (`300` requests per 15 minutes per IP) |
| `500` | Internal Server Error | Unexpected backend failure (safe message only) |
| `503` | Service Unavailable | MongoDB connection unavailable |

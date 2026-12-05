# Full Stack Development – Assignment 6
## REST API Development with MongoDB and Postman

---

## 1. Aim
To design, develop, test, and deploy a RESTful Web Service for a **Student Management System** using **Node.js**, **Express.js**, **MongoDB Atlas**, and **Mongoose**, and to verify all CRUD (Create, Read, Update, Delete) operations using **Postman**.

---

## 2. Problem Statement
Educational institutions need a reliable backend service to manage student records such as name, roll number, email, department, academic year, division, and phone number. Manual storage or unvalidated endpoints lead to duplicate roll numbers, invalid emails, and inconsistent responses. The goal is to develop a well-structured REST API that stores student records persistently in MongoDB, validates every request, handles errors gracefully, and returns standard JSON responses.

---

## 3. Objectives
1. Understand RESTful API architecture, HTTP methods, and standard HTTP status codes.
2. Build a modular Node.js + Express.js backend separated into `config`, `models`, `controllers`, `routes`, and `middleware`.
3. Connect the backend to a cloud MongoDB Atlas database (`student_management`) using Mongoose ODM.
4. Design a Mongoose `Student` schema with field validation, uniqueness constraints, and automatic timestamps.
5. Implement all five CRUD endpoints plus health check, pagination, search, filtering, and sorting.
6. Implement centralized error handling for invalid IDs, duplicate entries, missing fields, and server errors.
7. Test both positive and negative scenarios thoroughly using a Postman collection.
8. Prepare the API for cloud deployment on Render.

---

## 4. Software Requirements
- **Operating System:** Windows 10/11, macOS, or Linux
- **Runtime:** Node.js (v18 or higher) and npm
- **Backend Framework:** Express.js
- **Database:** MongoDB Atlas (Cloud NoSQL Database)
- **ODM Library:** Mongoose
- **Packages:** `dotenv`, `cors`, `morgan`, `express-validator`, `nodemon`
- **API Testing Tool:** Postman
- **Code Editor:** Visual Studio Code
- **Version Control & Deployment:** Git, GitHub, and Render

---

## 5. Hardware Requirements
- **Processor:** Dual-core 2.0 GHz or higher
- **RAM:** Minimum 4 GB (8 GB recommended)
- **Storage:** Minimum 2 GB free disk space
- **Network:** Active internet connection for npm packages, MongoDB Atlas, and Render deployment

---

## 6. REST API Architecture
This application follows a layered **Model–Controller–Route (MCR)** REST architecture:

1. **Client (Postman / Frontend / Mobile App):** Sends HTTP requests (`POST`, `GET`, `PUT`, `DELETE`) with JSON payloads.
2. **Express Server (`server.js`):** Parses JSON bodies (with a 10KB size limit), enables CORS, logs HTTP requests via `morgan`, and routes requests.
3. **Routes (`routes/studentRoutes.js`):** Maps resource URLs (`/api/students`, `/api/students/:id`) to middleware and controller functions.
4. **Validation Middleware (`middleware/validateMiddleware.js`):** Validates MongoDB ObjectIds, checks required fields, verifies types and formats, and rejects empty update bodies before hitting the database.
5. **Controllers (`controllers/studentController.js`):** Executes asynchronous CRUD business logic using `async/await` and sends consistent JSON responses.
6. **Model (`models/Student.js`):** Defines the Mongoose `Student` schema and interacts with MongoDB.
7. **Database (`config/db.js` → MongoDB Atlas):** Persists all student documents in the `student_management` database.
8. **Error Middleware (`middleware/errorMiddleware.js`):** Catches all errors centrally and sends clean JSON responses with appropriate HTTP status codes.

---

## 7. MongoDB Database Design
- **Database Name:** `student_management`
- **Collection Name:** `students` (automatically pluralized by Mongoose from the `Student` model)
- **Document Format (JSON / BSON):**
  ```json
  {
    "_id": "665f1a2b3c4d5e6f7a8b9c0d",
    "name": "Rahul Sharma",
    "rollNumber": 101,
    "email": "rahul@example.com",
    "department": "Information Technology",
    "year": "Second Year",
    "division": "A",
    "phone": "9876543210",
    "createdAt": "2026-12-05T10:15:30.000Z",
    "updatedAt": "2026-12-05T10:15:30.000Z"
  }
  ```
- **Unique Indexes:**
  - `rollNumber`: Ensures no two students share the same roll number.
  - `email`: Ensures no two students register with the same email address.

---

## 8. Mongoose Schema Explanation
The `Student` schema in `models/Student.js` enforces data integrity at the database layer:

| Field | Data Type | Constraints & Validation |
| :--- | :--- | :--- |
| `name` | `String` | Required, trimmed, 2 to 100 characters |
| `rollNumber` | `Number` | Required, unique, positive integer (`>= 1`) |
| `email` | `String` | Required, unique, trimmed, lowercase, valid email regex |
| `department` | `String` | Required, trimmed, 2 to 100 characters |
| `year` | `String` | Required, enum (`First Year`, `Second Year`, `Third Year`, `Fourth Year`, `FE`, `SE`, `TE`, `BE`) |
| `division` | `String` | Optional, trimmed, uppercase, max 10 characters |
| `phone` | `String` | Optional, trimmed, 10 to 15 numeric digits when provided |
| `createdAt` | `Date` | Auto-generated via `{ timestamps: true }` |
| `updatedAt` | `Date` | Auto-updated on modification via `{ timestamps: true }` |

---

## 9. CRUD Operation Explanation
1. **Create (`createStudent` – `POST /api/students`):** Validates input, extracts allowed fields, checks for duplicate email/roll number, saves a new document with `Student.create()`, and returns HTTP `201 Created`.
2. **Read All (`getAllStudents` – `GET /api/students`):** Queries the `students` collection with optional `page`, `limit`, `search`, `department`, `sortBy`, and `order` query parameters, returning total count, pagination metadata, and HTTP `200 OK`.
3. **Read One (`getStudentById` – `GET /api/students/:id`):** Validates the 24-character ObjectId, executes `Student.findById(id)`, returns `200 OK` if found or `404 Not Found` if missing.
4. **Update (`updateStudent` – `PUT /api/students/:id`):** Validates the ObjectId and non-empty body, checks for unique field conflicts on other records, updates the document using `Student.findByIdAndUpdate(id, { $set: updateData }, { returnDocument: 'after', runValidators: true })`, and returns `200 OK` or `404 Not Found`.
5. **Delete (`deleteStudent` – `DELETE /api/students/:id`):** Validates the ObjectId, deletes the document using `Student.findByIdAndDelete(id)`, and returns `200 OK` with a confirmation message or `404 Not Found`.

---

## 10. API Endpoint Table

| Sr. No. | Operation | HTTP Method | Endpoint URL | Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Health Check | `GET` | `/api/health` | `200` |
| 2 | Create Student | `POST` | `/api/students` | `201`, `400`, `409`, `500` |
| 3 | Get All Students | `GET` | `/api/students` | `200`, `500` |
| 4 | Get Student By ID | `GET` | `/api/students/:id` | `200`, `400`, `404`, `500` |
| 5 | Update Student | `PUT` | `/api/students/:id` | `200`, `400`, `404`, `409`, `500` |
| 6 | Delete Student | `DELETE` | `/api/students/:id` | `200`, `400`, `404`, `500` |

---

## 11. Postman Testing Procedure
1. Start the Express backend locally (`npm start`) after configuring `MONGODB_URI` in `.env`.
2. Launch Postman and import `postman/Student_Management_API.postman_collection.json`.
3. Verify the collection variable `baseUrl` equals `http://localhost:5000`.
4. Execute **GET API Health Check** to verify `"database": "connected"`.
5. Execute **Request 1 - POST Create Student**; Postman's test script verifies status `201` and automatically stores the returned `_id` into `{{studentId}}`.
6. Execute **Request 2 - GET All Students** and **Request 3 - GET Student By ID** to confirm persistence.
7. Execute **Request 4 - PUT Update Student** to verify record modification.
8. Run the **Negative Test Cases** folder to verify `400` (missing fields, invalid email, invalid ID, empty body), `409` (duplicate email, duplicate roll number), and `404` (non-existing ID).
9. Execute **Request 5 - DELETE Student** and re-run `GET Student By ID` to confirm the record was removed (`404 Not Found`).

---

## 12. Error Handling
Centralized error handling is implemented in `middleware/errorMiddleware.js`:
- **400 Bad Request:** Missing required fields, invalid email/phone/year, malformed JSON, empty update body, or invalid MongoDB ObjectId (`CastError`).
- **404 Not Found:** Undefined routes or student ID not found in MongoDB.
- **409 Conflict:** Duplicate `email` or duplicate `rollNumber` (MongoDB error code `11000`).
- **413 Payload Too Large:** Request body exceeding the `10kb` limit.
- **503 Service Unavailable:** MongoDB Atlas connection unavailable.
- **500 Internal Server Error:** Unexpected runtime failures (returns a safe generic message without leaking database credentials or stack traces).

---

## 13. Deployment Procedure (Render)
1. Push the project repository to GitHub (excluding `.env`).
2. Create a new **Web Service** on Render connected to the GitHub repository.
3. Set Build Command to `npm install` and Start Command to `npm start`.
4. Add environment variables `MONGODB_URI` and `NODE_ENV=production` in the Render dashboard.
5. Configure MongoDB Atlas Network Access with Render's outbound IPs (or least-privilege credentials during demo).
6. Deploy and verify `GET https://<your-service-name>.onrender.com/api/health`.
7. Update `baseUrl` in Postman to the deployed Render URL and run the test collection.

---

## 14. Results
- A complete, modular Student Management REST API was built using Node.js, Express.js, MongoDB, and Mongoose.
- All five CRUD operations, query features (pagination, search, department filter, sorting), input validation rules, and centralized error handlers were implemented.
- An importable Postman collection containing automated positive and negative test scripts was created for repeatable verification.

---

## 15. Conclusion
Through this practical assignment, we successfully learned how to design a RESTful backend architecture, connect Express.js to MongoDB Atlas using Mongoose, enforce schema and request validation, handle errors centrally, test API endpoints thoroughly with Postman, and configure a Node.js backend for cloud deployment.

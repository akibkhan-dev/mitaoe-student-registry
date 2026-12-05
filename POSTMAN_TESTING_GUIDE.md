# Postman Testing Guide — Student Management REST API

This guide explains how to import, execute, and verify all 18 positive and negative API tests using Postman, and how to capture authentic screenshots for your MITAOE FSD Lab Assignment 6 submission.

---

## 1. Import Collection and Environment
1. Open **Postman**.
2. Click **Import** in the top-left corner.
3. Select both files from the `postman/` directory:
   - `postman/Student_Management_API.postman_collection.json`
   - `postman/Student_Management_API.postman_environment.json`
4. In the top-right environment selector dropdown, select **Student Management API — Local & Production**.

---

## 2. Configure the Base URL
- If running `npm start` locally: keep `baseUrl` set to `http://localhost:5000`.
- If running `npm run dev` (full-stack dev): set `baseUrl` to `http://localhost:3000`.
- If testing your deployed Render backend: set `baseUrl` to your actual Render URL (e.g., `https://<your-service-name>.onrender.com`).

---

## 3. Recommended Execution Order
Run the requests in this sequence so dynamic variables (`{{studentId}}`) and duplicate conflict tests behave deterministically:

1. **01 - Health Check** (`GET /api/health`)
   - Verify HTTP `200 OK` and `"database": "connected"`.
2. **02 - Create Student** (`POST /api/students`)
   - Creates `Rahul Sharma` (Roll `101`, `rahul@mitaoe.ac.in`).
   - Verify HTTP `201 Created`.
   - The test script automatically stores the created `_id` in `{{studentId}}`.
3. **03 - Get All Students** (`GET /api/students`) — Verify `200 OK` and array output.
4. **04 - Get Student by ID** (`GET /api/students/{{studentId}}`) — Verify `200 OK` and matching `_id`.
5. **07 - Search Students**, **08 - Filter by Department**, **09 - Filter by Academic Year**, **10 - Pagination**, **11 - Sorting** — Verify `200 OK` and expected filtering/pagination metadata.
6. **12 - Invalid Email Test** (`400`), **13 - Missing Fields Test** (`400`), **14 - Invalid Phone Test** (`400`).
7. **15 - Duplicate Email Test** (`409`) and **16 - Duplicate Roll Number Test** (`409`) — Run while Rahul Sharma exists!
8. **17 - Invalid ID Test** (`400`) and **18 - Student Not Found Test** (`404`).
9. **05 - Update Student** (`PUT /api/students/{{studentId}}`) — Verify `200 OK` and updated name/department/year/division.
10. **06 - Delete Student** (`DELETE /api/students/{{studentId}}`) — Verify `200 OK` and deletion message.
11. Re-run **04 - Get Student by ID** to confirm the deleted student now returns `404 Not Found`.

---

## 4. Capturing Authentic Screenshots for Submission
Capture real screenshots after executing the requests against your running MongoDB-connected server:
1. `GET /api/health` response (`200 OK`, `"database": "connected"`).
2. `POST /api/students` request body, `201 Created` response, and passing **Test Results** tab.
3. `GET /api/students` showing pagination and stored student records.
4. `PUT /api/students/{{studentId}}` showing updated fields (`200 OK`).
5. `DELETE /api/students/{{studentId}}` showing deletion confirmation (`200 OK`).
6. Negative test examples (`400 Bad Request` for invalid email/ID, `409 Conflict` for duplicate email, `404 Not Found`).
7. MongoDB Atlas **Browse Collections** view showing documents inside `student_management.students`.

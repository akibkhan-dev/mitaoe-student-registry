# Student Management REST API & Academic Dashboard

## 1. Project Title
**Student Management REST API & University Administration Dashboard**

---

## 2. Assignment Information
- **College:** MIT Academy of Engineering, Alandi, Pune
- **Subject:** Full Stack Development (FSD) Lab
- **Assignment:** Assignment 6 – REST API Development with MongoDB and Postman
- **Architecture:** Full-Stack Node.js + Express.js + MongoDB Atlas (Mongoose) REST API with React + Vite + Tailwind CSS Dashboard

---

## 3. Project Overview
This project implements a complete, production-ready **Student Management RESTful Web Service** paired with an enterprise university administration dashboard. All student records (`name`, `rollNumber`, `email`, `department`, `year`, `division`, `phone`) are strictly validated, persisted in MongoDB Atlas (`student_management`), exposed via clean REST endpoints, and verified through an automated Postman test suite.

---

## 4. Features
- **Complete CRUD REST API:** `POST`, `GET` (all & by ID), `PUT`, and `DELETE` endpoints for `/api/students`.
- **Advanced Querying:** Pagination (`page`, `limit`), search (`name`, `rollNumber`, `email`), department filter (`department`), academic year filter (`year`), and sorting (`sortBy`, `order=asc|desc`).
- **Live Analytics & Health Endpoints:** `/api/students/stats` for real MongoDB aggregations and `/api/health` returning API status, MongoDB status, ISO timestamp, and application version.
- **Strict Validation & Security:** Mongoose + `express-validator` validation, required `division` and `phone` checks, unique `email` and `rollNumber` conflict handling (`409`), ObjectId verification (`400`), safe CORS configuration via `CLIENT_URL`, `10kb` JSON body limit, and API rate limiting (`express-rate-limit`).
- **University Administration Dashboard (React + Vite):** Dashboard analytics, searchable/filterable Student Directory table, Add/Edit Student forms with inline validation, Student Profile view, interactive API Documentation page, and Connection Settings.
- **Postman Testing Suite:** Importable Collection + Environment JSON files with 18 automated positive & negative requests.
- **Cloud Deployment Ready:** Configured for MongoDB Atlas, Render (`render.yaml`), and Vercel (`vercel.json`).

---

## 5. Technology Stack
- **Backend:** Node.js (CommonJS), Express.js, Mongoose ODM, `dotenv`, `cors`, `morgan`, `express-validator`, `express-rate-limit`, `nodemon`
- **Database:** MongoDB Atlas (`student_management`)
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React
- **API Testing:** Postman (Collection v2.1 + Environment JSON)
- **Cloud Hosting:** Render (Backend API), Vercel (Frontend Dashboard), MongoDB Atlas (Database)

---

## 6. Folder Structure
```text
Student-Management-API/
├── config/
│   └── db.js                                           # MongoDB Atlas connection via Mongoose
├── controllers/
│   └── studentController.js                            # CRUD + stats aggregation controllers
├── models/
│   └── Student.js                                      # Mongoose Student schema & validation
├── routes/
│   └── studentRoutes.js                                # Express Router for /api/students
├── middleware/
│   ├── errorMiddleware.js                              # Centralized error handler
│   ├── notFoundMiddleware.js                           # 404 route handler
│   └── validateMiddleware.js                           # Input, ObjectId & DB readiness guards
├── src/
│   ├── components/                                     # Dashboard, Directory, Forms, Details, Docs, Settings
│   ├── services/api.ts                                 # Real fetch client with configurable base URL
│   ├── types/student.ts                                # Shared TypeScript interfaces
│   ├── App.tsx                                         # Application layout shell
│   ├── index.css                                       # Tailwind v4 + typography configuration
│   └── main.tsx                                        # React entry point
├── postman/
│   ├── Student_Management_API.postman_collection.json  # 18 automated Postman requests
│   └── Student_Management_API.postman_environment.json # Local & production environment variables
├── docs/
│   ├── ASSIGNMENT_DOCUMENTATION.md                     # Quick assignment notes
│   └── VIVA_QUESTIONS.md                               # 25 Viva questions & answers
├── server.js                                           # Express server + Vite full-stack middleware
├── .env.example                                        # Environment variable template
├── .gitignore                                          # Excludes .env, node_modules, dist
├── package.json                                        # Dependencies & scripts
├── render.yaml                                         # Render deployment blueprint
├── vercel.json                                         # Vercel SPA rewrite configuration
├── API_DOCUMENTATION.md                                # Detailed API specification
├── POSTMAN_TESTING_GUIDE.md                            # Step-by-step Postman testing guide
├── PROJECT_REPORT.md                                   # Complete MITAOE academic report + viva
└── README.md                                           # Project documentation
```

---

## 7. Prerequisites
- **Node.js** v18 or higher and **npm**
- **MongoDB Atlas** account (Free M0 cluster)
- **Postman** desktop app or web agent
- **Git & GitHub** account (for Render & Vercel deployment)

---

## 8. Installation
```bash
git clone <your-github-repo-url>
cd <your-project-folder>
npm install
```

---

## 9. Environment Configuration
1. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
2. Update `.env` with your MongoDB Atlas URI:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/student_management?retryWrites=true&w=majority
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000
   VITE_API_URL=
   ```
   - Never commit `.env` or put MongoDB credentials in `VITE_*` frontend variables.

---

## 10. MongoDB Atlas Setup
1. Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user with username, strong password, and **Read and write to any database** (or least-privilege `readWrite` on `student_management`).
3. Under **Network Access**, add your current IP address for local testing.
4. Click **Connect → Drivers → Node.js**, copy the connection string, insert your password, and set it as `MONGODB_URI` in `.env`.

---

## 11. How to Run Locally
- **Full-Stack Development (Express API + React Dashboard on port 3000):**
  ```bash
  npm run dev
  ```
  Open `http://localhost:3000` in your browser.
- **Standalone Backend API on PORT from `.env` (default `5000`, matching Postman `baseUrl`):**
  ```bash
  npm start
  ```
- **Auto-reload with Nodemon:**
  ```bash
  npm run dev:watch
  ```
- **Production Frontend Build:**
  ```bash
  npm run build
  ```

---

## 12. API Endpoint Documentation
See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for the complete specification.

| Method | Endpoint | Description | Success Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | API status, MongoDB status, timestamp, and version | `200 OK` |
| `POST` | `/api/students` | Create a new student record | `201 Created` |
| `GET` | `/api/students` | List students (pagination, search, department/year filter, sorting) | `200 OK` |
| `GET` | `/api/students/stats` | Aggregated totals, department/year stats, recent records | `200 OK` |
| `GET` | `/api/students/:id` | Get a single student by MongoDB ObjectId | `200 OK` |
| `PUT` | `/api/students/:id` | Update an existing student record | `200 OK` |
| `DELETE` | `/api/students/:id` | Delete a student record by ObjectId | `200 OK` |

---

## 13. Example Request and Response

### Request (`POST /api/students`)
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

### Response (`201 Created`)
```json
{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "_id": "665f1a2b3c4d5e6f7a8b9c0d",
    "name": "Rahul Sharma",
    "rollNumber": 101,
    "email": "rahul@mitaoe.ac.in",
    "department": "Information Technology",
    "year": "Second Year",
    "division": "A",
    "phone": "9876543210",
    "createdAt": "2026-12-05T12:30:00.000Z",
    "updatedAt": "2026-12-05T12:30:00.000Z"
  }
}
```

---

## 14. Postman Testing Instructions
See [POSTMAN_TESTING_GUIDE.md](./POSTMAN_TESTING_GUIDE.md) for the complete testing walkthrough.
1. Import `postman/Student_Management_API.postman_collection.json`.
2. Import `postman/Student_Management_API.postman_environment.json` and select it as the active environment.
3. Ensure `baseUrl` is `http://localhost:5000` (for `npm start`) or `http://localhost:3000` (for `npm run dev`).
4. Run requests `01` through `18` to test health, CRUD lifecycle, search/filter/pagination/sorting, and all negative validation/conflict/404 cases.

---

## 15. Deployment Instructions

### Step A: Push to GitHub
```bash
git init
git add .
git commit -m "Complete Student Management REST API and Dashboard"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### Step B: Deploy Backend on Render
1. Open [Render](https://render.com) → **New → Web Service** and connect your GitHub repository.
2. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add Environment Variables on Render:
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `NODE_ENV` = `production`
   - `SERVE_FRONTEND` = `false`
   - `CLIENT_URL` = your Vercel frontend URL (once deployed, e.g. `https://your-app.vercel.app`)
4. In MongoDB Atlas **Network Access**, whitelist Render's outbound IPs (or configure least-privilege credentials for free-tier testing).
5. Verify `https://<your-render-service>.onrender.com/api/health` returns `"database": "connected"`.

### Step C: Deploy Frontend on Vercel
1. Open [Vercel](https://vercel.com) → **Add New → Project** and import the same GitHub repository.
2. Configure:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variable on Vercel:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com`
   - *(Never put `MONGODB_URI` in Vercel.)*
4. Deploy and copy your live Vercel URL into Render's `CLIENT_URL` environment variable, then redeploy Render.

### Step D: Verify Production API with Postman
1. Switch `baseUrl` in your Postman environment to `https://<your-render-service>.onrender.com`.
2. Run the collection to verify every CRUD and validation endpoint in production.

---

## 16. Screenshots (Placeholders for Real Captures)
Replace the placeholders below with actual screenshots taken after connecting MongoDB Atlas and executing Postman:

- `![Dashboard Overview](./screenshots/01-dashboard.png)` — *Capture the live Dashboard showing Total Students, Department/Year breakdowns, and Connected database status.*
- `![Student Directory](./screenshots/02-student-directory.png)` — *Capture the Student Directory table with search, department/year filters, and pagination.*
- `![Add Student Form](./screenshots/03-add-student.png)` — *Capture the Add Student form and success toast.*
- `![Postman Create Student 201](./screenshots/04-postman-create-201.png)` — *Capture Postman `POST /api/students` returning `201 Created` with passing test assertions.*
- `![Postman Collection Runner](./screenshots/05-postman-runner.png)` — *Capture Postman Collection Runner summary after executing all positive & negative tests.*
- `![MongoDB Atlas Documents](./screenshots/06-mongodb-atlas.png)` — *Capture MongoDB Atlas Browse Collections showing persisted student documents in `student_management.students`.*

---

## 17. Common Errors and Solutions
| Issue | Cause | Fix |
| :--- | :--- | :--- |
| `503 Database is not connected` | `MONGODB_URI` is missing or Atlas IP is not whitelisted | Set `MONGODB_URI` in `.env` and whitelist your IP in MongoDB Atlas Network Access |
| `409 Conflict` on Create/Update | Duplicate `email` or `rollNumber` already exists | Use a unique email and roll number |
| `400 Bad Request` on Create | Missing `division`, `phone`, or invalid email/phone format | Provide all 7 required fields with valid email and 10–15 digit phone number |
| `403 CORS policy` in production | Vercel frontend URL not listed in Render `CLIENT_URL` | Set `CLIENT_URL=https://your-app.vercel.app` in Render environment variables |
| `400 Invalid student ID format` | Malformed `:id` parameter | Pass a valid 24-character hex MongoDB ObjectId |

---

## 18. Conclusion
This project delivers a complete, validated, cloud-ready Student Management REST API integrated with MongoDB Atlas, tested through an automated Postman collection, and surfaced through a clean React university administration dashboard for MIT Academy of Engineering FSD Lab Assignment 6.

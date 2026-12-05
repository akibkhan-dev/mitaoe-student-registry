# Project Report — FSD Lab Assignment 6
## Student Management REST API with MongoDB, Postman & Dashboard

**Institution:** MIT Academy of Engineering, Alandi, Pune  
**Subject:** Full Stack Development (FSD) Laboratory  
**Assignment:** Assignment 6 – REST API Development with MongoDB and Postman

---

## 1. Problem Statement
Design, develop, and deploy a RESTful Web Service using Node.js, Express.js, and MongoDB to perform CRUD operations on student records, integrate it with a modern React management dashboard, and verify all API endpoints and error scenarios using Postman.

---

## 2. System Architecture (MVC + REST)
The application uses a layered MVC architecture:
- **Database Layer (`config/db.js`):** Connects to MongoDB Atlas (`student_management`) using Mongoose and environment variable `MONGODB_URI`.
- **Model Layer (`models/Student.js`):** Defines the `Student` schema with strict validation rules (`name`, `rollNumber`, `email`, `department`, `year`, `division`, `phone`, and automatic `createdAt`/`updatedAt` timestamps).
- **Controller Layer (`controllers/studentController.js`):** Implements asynchronous CRUD business logic (`createStudent`, `getAllStudents`, `getStudentStats`, `getStudentById`, `updateStudent`, `deleteStudent`) with field allowlisting, escaped regex search, department/year filtering, sorting, and pagination.
- **Route Layer (`routes/studentRoutes.js`):** Maps HTTP methods and URLs under `/api/students` to validation middleware and controller handlers.
- **Middleware Layer (`middleware/`):**
  - `validateMiddleware.js`: Validates MongoDB ObjectIds, field formats, strict primitive types (blocking NoSQL operator injection), non-empty update bodies, and database readiness.
  - `notFoundMiddleware.js`: Handles unknown routes with HTTP `404`.
  - `errorMiddleware.js`: Catches malformed JSON (`400`), CastError (`400`), duplicate key errors (`409`), validation errors (`400`), oversized payloads (`413`), DB failures (`503`), and unexpected errors (`500`) without leaking credentials or stack traces.
- **Presentation Layer (`src/`):** A responsive React + Vite + Tailwind CSS university administration dashboard calling the real REST endpoints.

---

## 3. Core Concepts Explained in Simple English

1. **What is a REST API?**  
   A REST (Representational State Transfer) API is a set of rules that lets software applications communicate over HTTP using standard methods (`GET`, `POST`, `PUT`, `DELETE`), clean resource URLs (like `/api/students`), and JSON data.
2. **What is Node.js?**  
   Node.js is a server-side JavaScript runtime built on Chrome's V8 engine that allows developers to build fast, scalable backend servers using JavaScript.
3. **What is Express.js?**  
   Express.js is a lightweight web framework for Node.js that simplifies defining routes, handling HTTP requests and responses, applying middleware, and managing errors.
4. **What is MongoDB?**  
   MongoDB is a NoSQL document database that stores records as flexible JSON-like BSON documents inside collections rather than rigid SQL tables.
5. **What is Mongoose?**  
   Mongoose is an Object Data Modeling (ODM) library for Node.js and MongoDB that adds schemas, field validation, unique indexing, type casting, and clean query methods.
6. **What is CRUD?**  
   CRUD stands for **Create** (`POST`), **Read** (`GET`), **Update** (`PUT`), and **Delete** (`DELETE`)—the four fundamental operations for persistent data.
7. **What is an HTTP Method?**  
   An HTTP method tells the server what action the client wants to perform on a resource: `GET` retrieves data, `POST` creates new data, `PUT` updates existing data, and `DELETE` removes data.
8. **What is JSON?**  
   JSON (JavaScript Object Notation) is a lightweight, human-readable text format made of key-value pairs and arrays used to exchange data between clients and REST APIs.
9. **What is Middleware?**  
   Middleware is a function that runs between receiving an HTTP request and sending a response. Examples include `express.json()` (parsing JSON), `cors()` (cross-origin access), `morgan` (request logging), `express-rate-limit` (abuse protection), input validation, and error handling.
10. **What is Schema Validation?**  
    Schema validation checks incoming data against defined rules (such as required fields, valid email format, positive roll number, and 10–15 digit phone number) before storing it in MongoDB.
11. **What is Postman?**  
    Postman is an API testing tool used to send HTTP requests (`GET`, `POST`, `PUT`, `DELETE`), inspect JSON responses and HTTP status codes, save dynamic variables, and run automated test scripts.
12. **What is API Deployment?**  
    API deployment hosts the backend server on a cloud platform (such as Render) connected to a cloud database (MongoDB Atlas) so frontend applications (hosted on Vercel) and users anywhere can access it securely over HTTPS.

---

## 4. Security Measures Implemented
- **Secret Management:** `MONGODB_URI` is read strictly from `process.env.MONGODB_URI` on the backend; `.env` is excluded via `.gitignore`; `.env.example` holds placeholder values only; zero secrets are placed in frontend `VITE_*` variables.
- **NoSQL Injection Prevention:** Request inputs are strictly type-checked (`typeof === 'string'`, `Number.isInteger`), whitelisted before database writes, and regex-escaped in search/filter queries.
- **Safe CORS:** Configured using `CLIENT_URL` so only trusted frontend origins can access the production API while allowing Postman/curl.
- **Payload & Abuse Limits:** JSON body size is capped at `10KB`, and `/api` routes enforce rate limiting (`300` requests per 15 minutes).
- **Safe Error Responses:** Stack traces, connection strings, and internal database errors are never returned to clients.

---

## 5. 25 Important Viva Questions and Answers

1. **What is REST API?**  
   An architectural style for web services that uses HTTP methods, stateless communication, resource-based URLs, and JSON responses.
2. **What is Node.js?**  
   An event-driven, non-blocking JavaScript runtime built on V8 for executing JavaScript on the server.
3. **What is Express.js?**  
   A minimal Node.js web framework used to define routes, middleware, and REST APIs cleanly.
4. **What is MongoDB?**  
   A document-oriented NoSQL database that stores records as BSON documents inside collections.
5. **What is Mongoose?**  
   An ODM library that provides schemas, validation, and model queries for MongoDB in Node.js.
6. **What is a Schema vs. a Model in Mongoose?**  
   A **Schema** defines the structure and validation rules of documents; a **Model** is the compiled class used to query and modify the MongoDB collection.
7. **What does CRUD stand for?**  
   Create (`POST`), Read (`GET`), Update (`PUT`/`PATCH`), and Delete (`DELETE`).
8. **What is the difference between `GET` and `POST`?**  
   `GET` retrieves data using URL parameters without changing server state; `POST` sends a JSON body to create a new resource.
9. **What is the difference between `PUT` and `PATCH`?**  
   `PUT` updates/replaces a target resource; `PATCH` applies a partial update to specific fields.
10. **What does `DELETE` do?**  
    Removes an existing resource identified by its URL parameter (e.g., `/api/students/:id`).
11. **What is JSON?**  
    JavaScript Object Notation—a lightweight text format for structured data exchange.
12. **Explain HTTP status codes 200, 201, 400, 404, 409, and 500.**  
    `200` OK, `201` Created, `400` Bad Request (validation/ID error), `404` Not Found, `409` Conflict (duplicate unique key), `500` Internal Server Error.
13. **What is a MongoDB ObjectId?**  
    A unique 12-byte (24-hex-character) primary key automatically generated for each document's `_id` field.
14. **What is middleware in Express?**  
    A function `(req, res, next)` executed in the request-response lifecycle for logging, parsing, CORS, validation, or error handling.
15. **Why do we use `async/await` in controllers?**  
    Database calls are asynchronous; `async/await` lets us wait for MongoDB promises cleanly and forward errors to centralized error middleware via `try/catch` and `next(error)`.
16. **What is `findByIdAndUpdate` with `runValidators: true`?**  
    A Mongoose method that finds a document by `_id`, applies updates, returns the updated document (`returnDocument: 'after'`), and enforces schema validation rules during updates.
17. **How does the API handle duplicate emails or roll numbers?**  
    Both `email` and `rollNumber` have unique constraints in Mongoose and explicit duplicate checks in the controller, returning HTTP `409 Conflict` with a clear message.
18. **Why do we validate MongoDB ObjectIds before querying?**  
    To fail fast with HTTP `400 Bad Request` when a malformed ID is supplied instead of triggering unhandled database cast errors.
19. **What is CORS and why is it needed?**  
    Cross-Origin Resource Sharing controls which frontend domains (like Vercel) are allowed by browsers to call a backend hosted on another domain (like Render).
20. **What is Postman used for?**  
    Sending HTTP requests, automating status/schema assertions with JavaScript test scripts, chaining dynamic variables (`{{studentId}}`), and verifying positive and negative API scenarios.
21. **What is the purpose of `GET /api/health`?**  
    Allows developers, Render health checks, and the frontend dashboard to verify that the API server is running and check live MongoDB connectivity.
22. **How are pagination and search implemented in MongoDB?**  
    Pagination uses `.skip((page - 1) * limit).limit(limit)` with `countDocuments()`; search uses escaped case-insensitive `$regex` filters across `name`, `email`, and `department` plus exact `rollNumber` matching.
23. **What is rate limiting?**  
    Restricting the number of requests a client IP can make within a time window (using `express-rate-limit`) to protect the API from abuse or accidental floods.
24. **Why do we use environment variables and `.env.example`?**  
    Environment variables keep database passwords and deployment URLs out of source code and GitHub, while `.env.example` documents required keys safely without real credentials.
25. **How are the frontend and backend deployed separately in the cloud?**  
    The Express REST API is deployed to Render with `MONGODB_URI` and `CLIENT_URL`, MongoDB is hosted on MongoDB Atlas, and the React Vite dashboard is deployed to Vercel with `VITE_API_URL` pointing to Render.

---

## 6. Conclusion
The upgraded Student Management REST API and React Dashboard fulfill all requirements of MITAOE Full Stack Development Lab Assignment 6, combining clean MVC backend architecture, strict validation, MongoDB Atlas persistence, automated Postman testing, security best practices, and cloud deployment readiness.

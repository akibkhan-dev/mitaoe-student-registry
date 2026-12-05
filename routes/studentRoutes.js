/**
 * Student Routes
 * Maps RESTful HTTP endpoints under /api/students to controller functions.
 */

const express = require('express');
const {
  createStudent,
  getAllStudents,
  getStudentStats,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const {
  requireDatabaseConnection,
  validateObjectId,
  validateCreateStudent,
  validateUpdateStudent,
} = require('../middleware/validateMiddleware');

const router = express.Router();

// GET /api/students/stats -> Aggregated statistics for dashboard
router.get('/stats', requireDatabaseConnection, getStudentStats);

// POST /api/students -> Create a new student
// GET  /api/students -> Retrieve all students (with pagination, search, department & year filters, sorting)
router
  .route('/')
  .post(validateCreateStudent, requireDatabaseConnection, createStudent)
  .get(requireDatabaseConnection, getAllStudents);

// GET    /api/students/:id -> Retrieve a student by MongoDB ObjectId
// PUT    /api/students/:id -> Update a student by MongoDB ObjectId
// DELETE /api/students/:id -> Delete a student by MongoDB ObjectId
router
  .route('/:id')
  .get(validateObjectId, requireDatabaseConnection, getStudentById)
  .put(validateObjectId, validateUpdateStudent, requireDatabaseConnection, updateStudent)
  .delete(validateObjectId, requireDatabaseConnection, deleteStudent);

module.exports = router;

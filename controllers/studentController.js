/**
 * Student Controller
 * Contains all CRUD business logic and analytics aggregations for the Student Management REST API.
 */

const Student = require('../models/Student');
const { ALLOWED_STUDENT_FIELDS } = require('../middleware/validateMiddleware');

const ALLOWED_SORT_FIELDS = [
  'name',
  'rollNumber',
  'email',
  'department',
  'year',
  'division',
  'createdAt',
  'updatedAt',
];

/**
 * Escapes special regular expression characters to prevent ReDoS or regex injection.
 */
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Extracts only allowed student properties from req.body (prevents mass assignment).
 */
function pickStudentFields(body) {
  const result = {};

  for (const field of ALLOWED_STUDENT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined) {
      if (field === 'email' && typeof body[field] === 'string') {
        result[field] = body[field].trim().toLowerCase();
      } else if (field === 'division' && typeof body[field] === 'string') {
        result[field] = body[field].trim().toUpperCase();
      } else if (typeof body[field] === 'string') {
        result[field] = body[field].trim();
      } else {
        result[field] = body[field];
      }
    }
  }

  return result;
}

/**
 * @desc    Create a new student record
 * @route   POST /api/students
 * @access  Public
 */
async function createStudent(req, res, next) {
  try {
    const studentData = pickStudentFields(req.body);

    // Explicitly check for existing email or rollNumber to return clear 409 messages
    const existingStudent = await Student.findOne({
      $or: [
        { email: studentData.email },
        { rollNumber: studentData.rollNumber },
      ],
    }).lean();

    if (existingStudent) {
      if (existingStudent.email === studentData.email) {
        return res.status(409).json({
          success: false,
          message: 'A student with this email address already exists',
        });
      }
      return res.status(409).json({
        success: false,
        message: 'A student with this roll number already exists',
      });
    }

    const createdStudent = await Student.create(studentData);

    return res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: createdStudent,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @desc    Get all students (supports pagination, search, department & year filters, sorting)
 * @route   GET /api/students
 * @access  Public
 */
async function getAllStudents(req, res, next) {
  try {
    // Parse and clamp pagination parameters safely
    const rawPage = Number.parseInt(String(req.query.page || '1'), 10);
    const rawLimit = Number.parseInt(String(req.query.limit || '10'), 10);
    const page = Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;
    const limit =
      Number.isNaN(rawLimit) || rawLimit < 1 ? 10 : Math.min(rawLimit, 100);
    const skip = (page - 1) * limit;

    // Build MongoDB filter query safely
    const filter = {};

    // Department filter: GET /api/students?department=Information Technology
    if (typeof req.query.department === 'string' && req.query.department.trim()) {
      const escapedDept = escapeRegex(req.query.department.trim());
      filter.department = { $regex: `^${escapedDept}$`, $options: 'i' };
    }

    // Year filter: GET /api/students?year=Second Year
    if (typeof req.query.year === 'string' && req.query.year.trim()) {
      const escapedYear = escapeRegex(req.query.year.trim());
      filter.year = { $regex: `^${escapedYear}$`, $options: 'i' };
    }

    // Search filter: GET /api/students?search=Rahul (matches name, email, department, or rollNumber)
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const searchText = req.query.search.trim();
      const escapedSearch = escapeRegex(searchText);
      const searchConditions = [
        { name: { $regex: escapedSearch, $options: 'i' } },
        { email: { $regex: escapedSearch, $options: 'i' } },
        { department: { $regex: escapedSearch, $options: 'i' } },
      ];

      // Allow numeric search to also match rollNumber
      if (/^\d+$/.test(searchText)) {
        searchConditions.push({ rollNumber: Number(searchText) });
      }

      filter.$or = searchConditions;
    }

    // Sorting: GET /api/students?sortBy=name&order=asc
    const requestedSortBy =
      typeof req.query.sortBy === 'string' ? req.query.sortBy.trim() : 'createdAt';
    const sortBy = ALLOWED_SORT_FIELDS.includes(requestedSortBy)
      ? requestedSortBy
      : 'createdAt';
    const sortOrder =
      typeof req.query.order === 'string' &&
      req.query.order.trim().toLowerCase() === 'asc'
        ? 1
        : -1;

    const [students, totalRecords] = await Promise.all([
      Student.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit),
      Student.countDocuments(filter),
    ]);

    const totalPages = totalRecords === 0 ? 0 : Math.ceil(totalRecords / limit);

    return res.status(200).json({
      success: true,
      message:
        students.length === 0
          ? 'No student records found'
          : 'Students retrieved successfully',
      count: students.length,
      pagination: {
        totalRecords,
        currentPage: page,
        totalPages,
        limit,
      },
      data: students,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @desc    Get aggregated dashboard statistics (totals, department counts, year counts, recent records)
 * @route   GET /api/students/stats
 * @access  Public
 */
async function getStudentStats(req, res, next) {
  try {
    const [totalStudents, departmentStats, yearStats, recentStudents, recentlyUpdated] =
      await Promise.all([
        Student.countDocuments(),
        Student.aggregate([
          { $group: { _id: '$department', count: { $sum: 1 } } },
          { $project: { _id: 0, department: '$_id', count: 1 } },
          { $sort: { count: -1, department: 1 } },
        ]),
        Student.aggregate([
          { $group: { _id: '$year', count: { $sum: 1 } } },
          { $project: { _id: 0, year: '$_id', count: 1 } },
          { $sort: { count: -1, year: 1 } },
        ]),
        Student.find().sort({ createdAt: -1 }).limit(5).lean(),
        Student.find().sort({ updatedAt: -1 }).limit(6).lean(),
      ]);

    const recentActivity = recentlyUpdated.map((student) => {
      const created = new Date(student.createdAt).getTime();
      const updated = new Date(student.updatedAt).getTime();
      const isUpdated = updated - created > 1000;
      return {
        studentId: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        department: student.department,
        action: isUpdated ? 'updated' : 'created',
        timestamp: student.updatedAt,
      };
    });

    return res.status(200).json({
      success: true,
      message: 'Student statistics retrieved successfully',
      data: {
        totalStudents,
        departmentCount: departmentStats.length,
        yearCount: yearStats.length,
        departmentStats,
        yearStats,
        recentStudents,
        recentActivity,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @desc    Get a single student record by MongoDB ObjectId
 * @route   GET /api/students/:id
 * @access  Public
 */
async function getStudentById(req, res, next) {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student retrieved successfully',
      data: student,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @desc    Update an existing student record by MongoDB ObjectId
 * @route   PUT /api/students/:id
 * @access  Public
 */
async function updateStudent(req, res, next) {
  try {
    const updateData = pickStudentFields(req.body);

    // Check for duplicate email or rollNumber on another student record
    if (updateData.email !== undefined || updateData.rollNumber !== undefined) {
      const duplicateConditions = [];
      if (updateData.email !== undefined) {
        duplicateConditions.push({ email: updateData.email });
      }
      if (updateData.rollNumber !== undefined) {
        duplicateConditions.push({ rollNumber: updateData.rollNumber });
      }

      const conflictingStudent = await Student.findOne({
        _id: { $ne: req.params.id },
        $or: duplicateConditions,
      }).lean();

      if (conflictingStudent) {
        if (updateData.email && conflictingStudent.email === updateData.email) {
          return res.status(409).json({
            success: false,
            message: 'A student with this email address already exists',
          });
        }
        return res.status(409).json({
          success: false,
          message: 'A student with this roll number already exists',
        });
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      {
        returnDocument: 'after',
        runValidators: true,
      }
    );

    if (!updatedStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: updatedStudent,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * @desc    Delete a student record by MongoDB ObjectId
 * @route   DELETE /api/students/:id
 * @access  Public
 */
async function deleteStudent(req, res, next) {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);

    if (!deletedStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
      data: deletedStudent,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createStudent,
  getAllStudents,
  getStudentStats,
  getStudentById,
  updateStudent,
  deleteStudent,
};

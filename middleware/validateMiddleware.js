/**
 * Input Validation & Request Guard Middleware
 * Validates MongoDB ObjectIds, request payloads, data types, and DB readiness.
 */

const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const { ALLOWED_YEARS, EMAIL_REGEX, PHONE_REGEX } = require('../models/Student');

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const ALLOWED_STUDENT_FIELDS = [
  'name',
  'rollNumber',
  'email',
  'department',
  'year',
  'division',
  'phone',
];

/**
 * Ensures MongoDB is connected before executing database queries.
 */
function requireDatabaseConnection(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message:
        'Database is not connected. Please set MONGODB_URI in your environment and ensure MongoDB Atlas is accessible.',
    });
  }
  return next();
}

/**
 * Validates that req.params.id is a valid 24-character MongoDB ObjectId.
 */
function validateObjectId(req, res, next) {
  const { id } = req.params;

  if (
    typeof id !== 'string' ||
    !OBJECT_ID_REGEX.test(id) ||
    !mongoose.Types.ObjectId.isValid(id)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid student ID format. Please provide a valid MongoDB ObjectId.',
    });
  }

  return next();
}

/**
 * Ensures req.body is a non-null JSON object (not an array or primitive).
 */
function requireJsonObjectBody(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      message: 'Request body must be a valid JSON object.',
    });
  }
  return next();
}

/**
 * Rejects empty update requests or payloads with no recognized student fields.
 */
function requireNonEmptyUpdateBody(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      message: 'Request body must be a valid JSON object.',
    });
  }

  const providedAllowedFields = ALLOWED_STUDENT_FIELDS.filter((field) =>
    Object.prototype.hasOwnProperty.call(req.body, field)
  );

  if (providedAllowedFields.length === 0) {
    return res.status(400).json({
      success: false,
      message:
        'Update request body cannot be empty. Provide at least one valid field to update (name, rollNumber, email, department, year, division, phone).',
    });
  }

  return next();
}

/**
 * Collects express-validator results and sends a structured 400 Bad Request response.
 */
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(400).json({
      success: false,
      message: formattedErrors[0].message,
      errors: formattedErrors,
    });
  }

  return next();
}

/**
 * Strict type helpers to prevent NoSQL operator injection (e.g., { "$gt": "" }).
 */
const isStrictString = (value) => typeof value === 'string';
const isStrictPositiveInteger = (value) =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  Number.isInteger(value) &&
  value >= 1 &&
  value <= 999999999;

/**
 * Validation rules for POST /api/students
 */
const validateCreateStudent = [
  requireJsonObjectBody,
  body('name')
    .exists({ values: 'null' })
    .withMessage('Student name is required')
    .bail()
    .custom(isStrictString)
    .withMessage('Student name must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Student name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Student name must be between 2 and 100 characters'),

  body('rollNumber')
    .exists({ values: 'null' })
    .withMessage('Roll number is required')
    .bail()
    .custom(isStrictPositiveInteger)
    .withMessage('Roll number must be a valid positive whole number'),

  body('email')
    .exists({ values: 'null' })
    .withMessage('Email address is required')
    .bail()
    .custom(isStrictString)
    .withMessage('Email address must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Email address cannot be empty')
    .isLength({ max: 150 })
    .withMessage('Email address cannot exceed 150 characters')
    .matches(EMAIL_REGEX)
    .withMessage('Please provide a valid email address'),

  body('department')
    .exists({ values: 'null' })
    .withMessage('Department is required')
    .bail()
    .custom(isStrictString)
    .withMessage('Department must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Department cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Department must be between 2 and 100 characters'),

  body('year')
    .exists({ values: 'null' })
    .withMessage('Academic year is required')
    .bail()
    .custom(isStrictString)
    .withMessage('Academic year must be a string')
    .bail()
    .trim()
    .isIn(ALLOWED_YEARS)
    .withMessage(`Year must be one of: ${ALLOWED_YEARS.join(', ')}`),

  body('division')
    .exists({ values: 'null' })
    .withMessage('Division is required')
    .bail()
    .custom(isStrictString)
    .withMessage('Division must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Division cannot be empty')
    .isLength({ min: 1, max: 10 })
    .withMessage('Division cannot exceed 10 characters'),

  body('phone')
    .exists({ values: 'null' })
    .withMessage('Phone number is required')
    .bail()
    .custom(isStrictString)
    .withMessage('Phone number must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Phone number cannot be empty')
    .matches(PHONE_REGEX)
    .withMessage('Phone number must contain 10 to 15 numeric digits'),

  handleValidationErrors,
];

/**
 * Validation rules for PUT /api/students/:id
 */
const validateUpdateStudent = [
  requireNonEmptyUpdateBody,
  body('name')
    .optional()
    .custom(isStrictString)
    .withMessage('Student name must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Student name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Student name must be between 2 and 100 characters'),

  body('rollNumber')
    .optional()
    .custom(isStrictPositiveInteger)
    .withMessage('Roll number must be a valid positive whole number'),

  body('email')
    .optional()
    .custom(isStrictString)
    .withMessage('Email address must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Email address cannot be empty')
    .isLength({ max: 150 })
    .withMessage('Email address cannot exceed 150 characters')
    .matches(EMAIL_REGEX)
    .withMessage('Please provide a valid email address'),

  body('department')
    .optional()
    .custom(isStrictString)
    .withMessage('Department must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Department cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Department must be between 2 and 100 characters'),

  body('year')
    .optional()
    .custom(isStrictString)
    .withMessage('Academic year must be a string')
    .bail()
    .trim()
    .isIn(ALLOWED_YEARS)
    .withMessage(`Year must be one of: ${ALLOWED_YEARS.join(', ')}`),

  body('division')
    .optional()
    .custom(isStrictString)
    .withMessage('Division must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Division cannot be empty')
    .isLength({ min: 1, max: 10 })
    .withMessage('Division cannot exceed 10 characters'),

  body('phone')
    .optional()
    .custom(isStrictString)
    .withMessage('Phone number must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Phone number cannot be empty')
    .matches(PHONE_REGEX)
    .withMessage('Phone number must contain 10 to 15 numeric digits'),

  handleValidationErrors,
];

module.exports = {
  ALLOWED_STUDENT_FIELDS,
  requireDatabaseConnection,
  validateObjectId,
  validateCreateStudent,
  validateUpdateStudent,
};

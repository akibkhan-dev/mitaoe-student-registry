/**
 * Student Mongoose Schema and Model
 * Defines the structure, data types, and validation rules for student records.
 */

const mongoose = require('mongoose');

const ALLOWED_YEARS = [
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
  'FE',
  'SE',
  'TE',
  'BE',
];

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^[0-9]{10,15}$/;

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      minlength: [2, 'Student name must be at least 2 characters long'],
      maxlength: [100, 'Student name cannot exceed 100 characters'],
    },
    rollNumber: {
      type: Number,
      required: [true, 'Roll number is required'],
      unique: true,
      min: [1, 'Roll number must be a positive number'],
      max: [999999999, 'Roll number is too large'],
      validate: {
        validator: Number.isInteger,
        message: 'Roll number must be a whole positive integer',
      },
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [150, 'Email address cannot exceed 150 characters'],
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      minlength: [2, 'Department must be at least 2 characters long'],
      maxlength: [100, 'Department cannot exceed 100 characters'],
    },
    year: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
      enum: {
        values: ALLOWED_YEARS,
        message: `Year must be one of: ${ALLOWED_YEARS.join(', ')}`,
      },
    },
    division: {
      type: String,
      required: [true, 'Division is required'],
      trim: true,
      uppercase: true,
      minlength: [1, 'Division cannot be empty'],
      maxlength: [10, 'Division cannot exceed 10 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [PHONE_REGEX, 'Phone number must contain 10 to 15 numeric digits'],
    },
  },
  {
    // Automatically adds createdAt and updatedAt Date fields
    timestamps: true,
    versionKey: false,
  }
);

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
module.exports.ALLOWED_YEARS = ALLOWED_YEARS;
module.exports.EMAIL_REGEX = EMAIL_REGEX;
module.exports.PHONE_REGEX = PHONE_REGEX;

const { body, param, validationResult } = require('express-validator');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

// Student creation validation rules
const studentValidationRules = () => {
  return [
    body('studentName')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Student name must be between 2 and 100 characters')
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage('Student name can only contain letters and spaces'),

    body('registrationNumber')
      .trim()
      .notEmpty()
      .withMessage('Registration number is required')
      .isLength({ min: 5, max: 50 })
      .withMessage('Registration number must be between 5 and 50 characters'),

    body('collegeName')
      .trim()
      .isLength({ min: 5, max: 200 })
      .withMessage('College name must be between 5 and 200 characters'),

    body('department')
      .trim()
      .notEmpty()
      .withMessage('Department is required'),

    body('year')
      .isIn(['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year'])
      .withMessage('Invalid year selection'),

    body('dateOfBirth')
      .isISO8601()
      .withMessage('Invalid date format')
      .custom((value) => {
        const birthDate = new Date(value);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        if (age < 16 || age > 50) {
          throw new Error('Age must be between 16 and 50 years');
        }
        return true;
      }),

    body('gender')
      .isIn(['Male', 'Female', 'Other'])
      .withMessage('Invalid gender selection'),

    body('address')
      .trim()
      .isLength({ min: 10, max: 500 })
      .withMessage('Address must be between 10 and 500 characters'),

    body('phoneNumber')
      .matches(/^[6-9]\d{9}$/)
      .withMessage('Please enter a valid 10-digit Indian phone number'),

    body('email')
      .isEmail()
      .withMessage('Please enter a valid email address')
      .normalizeEmail(),

    body('internshipDomain')
      .isIn([
        'Full Stack Development (MERN)',
        'Full Stack Development (Java)',
        'Full Stack Web Development (Python)',
        'AI / ML',
      ])
      .withMessage('Invalid internship domain'),

    body('internshipDuration')
  .trim()
  .notEmpty()
  .withMessage('Internship duration is required')
  .isLength({ min: 2, max: 100 })
  .withMessage('Duration must be between 2 and 100 characters'),
  ];
};

// Student ID validation for GET request
const studentIdValidationRules = () => {
  return [
    param('id')
      .isInt({ min: 1 })
      .withMessage('Student ID must be a positive integer'),
  ];
};

module.exports = {
  validate,
  studentValidationRules,
  studentIdValidationRules,
};
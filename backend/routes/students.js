const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const { generateQRCode } = require('../utils/qrGenerator');
const {
  validate,
  studentValidationRules,
  studentIdValidationRules,
} = require('../middleware/validator');

/**
 * @route   POST /api/students
 * @desc    Create a new student record with QR code
 * @access  Admin (Add authentication middleware in production)
 */
/**
 * @route   POST /api/students
 * @desc    Create a new student record with QR code
 * @access  Admin (Add authentication middleware in production)
 */
router.post('/', studentValidationRules(), validate, async (req, res) => {
  try {
    const {
      studentName,
      registrationNumber,
      collegeName,
      department,
      year,
      dateOfBirth,
      gender,
      address,
      phoneNumber,
      email,
      internshipDomain,
      internshipDuration,
    } = req.body;

    // Check if email or registration number already exists
    const existingStudent = await Student.findOne({
      $or: [{ email }, { registrationNumber }],
    });

    if (existingStudent) {
      const field = existingStudent.email === email ? 'email' : 'registration number';
      return res.status(409).json({
        success: false,
        message: `A student with this ${field} already exists. Please use a different ${field}.`,
        field: field === 'email' ? 'email' : 'registrationNumber',
      });
    }

    // Get next student ID manually
    const nextStudentId = await Student.getNextStudentId();
    console.log('📋 Next Student ID:', nextStudentId);

    // Create student with explicit studentId
    const student = new Student({
      studentId: nextStudentId,
      studentName,
      registrationNumber,
      collegeName,
      department,
      year,
      dateOfBirth,
      gender,
      address,
      phoneNumber,
      email,
      internshipDomain,
      internshipDuration,
    });

    // Save to database
    await student.save();
    console.log('✅ Student saved to database:', student.studentId);

    // Generate QR code URL - use environment variable or default to localhost
    const baseUrl = process.env.QR_BASE_URL || 'http://localhost:3000';
    const verificationUrl = `${baseUrl}/${student.studentId}`;
    const qrCodeDataURL = await generateQRCode(verificationUrl);

    // Update student with QR code
    student.qrCodeUrl = qrCodeDataURL;
    await student.save();

    console.log(`✅ Student registered: ID=${student.studentId}, URL=${verificationUrl}`);

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      data: {
        studentId: student.studentId,
        studentName: student.studentName,
        registrationNumber: student.registrationNumber,
        email: student.email,
        qrCodeUrl: student.qrCodeUrl,
        verificationUrl,
      },
    });
  } catch (error) {
    console.error('❌ Error creating student:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.keys(error.errors).map((key) => ({
        field: key,
        message: error.errors[key].message,
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check the form fields.',
        errors: errors,
      });
    }

    // Handle duplicate key error
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(409).json({
        success: false,
        message: `A student with this ${field} already exists.`,
        field: field,
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to register student. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});
/**
 * @route   GET /api/students/:id
 * @desc    Get student details by ID for verification (Public endpoint)
 * @access  Public
 */
router.get('/:id', studentIdValidationRules(), validate, async (req, res) => {
  try {
    const studentId = parseInt(req.params.id);

    const student = await Student.findOne({ studentId, isActive: true });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Invalid or Unverified Certificate',
        verified: false,
      });
    }

    // Return only public-safe data
    res.status(200).json({
      success: true,
      message: 'Certificate verified successfully',
      verified: true,
      data: student.getPublicData(),
    });
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify certificate',
      verified: false,
    });
  }
});

/**
 * @route   GET /api/students
 * @desc    Get all students (Admin only - add auth in production)
 * @access  Admin
 */
router.get('/', async (req, res) => {
  try {
    const students = await Student.find()
      .select('-__v')
      .sort({ studentId: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch students',
    });
  }
});

/**
 * @route   DELETE /api/students/:id
 * @desc    Soft delete student (sets isActive to false)
 * @access  Admin
 */
router.delete('/:id', studentIdValidationRules(), validate, async (req, res) => {
  try {
    const studentId = parseInt(req.params.id);

    const student = await Student.findOne({ studentId });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    student.isActive = false;
    await student.save();

    res.status(200).json({
      success: true,
      message: 'Student deactivated successfully',
    });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to deactivate student',
    });
  }
});

module.exports = router;
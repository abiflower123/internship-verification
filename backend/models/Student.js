const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: Number,
      unique: true,
      index: true,
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    registrationNumber: {
      type: String,
      required: [true, 'Registration number is required'],
      trim: true,
      uppercase: true,
    },
    collegeName: {
      type: String,
      required: [true, 'College name is required'],
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    year: {
      type: String,
      required: [true, 'Year is required'],
      enum: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year'],
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: ['Male', 'Female', 'Other'],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit phone number starting with 6-9'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email address',
      ],
    },
    internshipDomain: {
      type: String,
      required: [true, 'Internship domain is required'],
      enum: [
        'Full Stack Development (MERN)',
        'Full Stack Development (Java)',
        'Full Stack Web Development (Python)',
        'AI / ML',
      ],
    },
    internshipDuration: {
      type: String,
      required: [true, 'Internship duration is required'],
      trim: true,
    },
    qrCodeUrl: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Static method to get next student ID
studentSchema.statics.getNextStudentId = async function() {
  const lastStudent = await this.findOne().sort({ studentId: -1 }).limit(1);
  return lastStudent ? lastStudent.studentId + 1 : 1;
};

// Method to get public-safe data (for verification page)
studentSchema.methods.getPublicData = function () {
  return {
    studentId: this.studentId,
    studentName: this.studentName,
    registrationNumber: this.registrationNumber,
    collegeName: this.collegeName,
    department: this.department,
    year: this.year,
    internshipDomain: this.internshipDomain,
    internshipDuration: this.internshipDuration,
    isActive: this.isActive,
  };
};

module.exports = mongoose.model('Student', studentSchema);
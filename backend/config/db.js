const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Create index for Student ID to ensure uniqueness and fast lookups
    const Student = mongoose.model('Student');
    if (Student) {
      await Student.collection.createIndex({ studentId: 1 }, { unique: true });
      console.log('✅ Student ID index created');
    }
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
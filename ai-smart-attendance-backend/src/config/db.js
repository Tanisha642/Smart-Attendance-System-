import mongoose from 'mongoose';
import User from '../models/User.js';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Clean up any legacy admin accounts
    await User.deleteMany({ username: { $in: ['admin', 'tanishafartode'] } });

    const adminExists = await User.findOne({ username: 'abcd' });
    if (!adminExists) {
      console.log('Admin user abcd not found. Creating default admin...');
      await User.create({
        username: 'abcd',
        password: 'eight123', // Hashed by User model pre-save hook
        name: 'Class Coordinator',
        role: 'Administrator',
        email: 'coordinator@university.edu',
        avatarUrl: ''
      });
      console.log('Default admin user (abcd / eight123 - Class Coordinator) created successfully! 🌱');
    } else {
      adminExists.name = 'Class Coordinator';
      adminExists.password = 'eight123';
      await adminExists.save();
      console.log('Admin user abcd updated with Class Coordinator credentials! 🌱');
    }
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    process.exit(1); // Exit process with failure
  }
};

export default connectDB;

/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance-backend/src/server.js */
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import app from './app.js';

// Configure dotenv
dotenv.config();

// Connect to MongoDB Database
connectDB();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Unhandled Rejection Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});

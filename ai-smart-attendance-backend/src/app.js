/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance-backend/src/app.js */
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();

// Standard middleware
app.use(cors()); // Allow cross-origin requests from frontend port 5173
app.use(express.json({ limit: '10mb' })); // Support base64 photos upload
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logger
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'SystemAttend AI Core Backend', timestamp: new Date() });
});

// Mounting routers
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);

// Fallbacks and Global Error intercepts
app.use(notFound);
app.use(errorHandler);

export default app;

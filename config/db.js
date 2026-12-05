/**
 * Database Configuration (MongoDB Atlas via Mongoose)
 * Connects the Student Management REST API to the "student_management" database.
 */

const mongoose = require('mongoose');

const DB_NAME = 'student_management';

/**
 * Maps Mongoose numeric readyState to a readable status string.
 * 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
 */
function getDatabaseStatus() {
  switch (mongoose.connection.readyState) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    case 3:
      return 'disconnecting';
    default:
      return 'disconnected';
  }
}

/**
 * Establishes connection to MongoDB using MONGODB_URI from environment variables.
 * Never hardcodes credentials or logs sensitive URI details.
 */
async function connectDB() {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI || !mongoURI.trim()) {
    console.warn(
      '[Database] MONGODB_URI is not configured. Set MONGODB_URI in your .env file to enable database operations.'
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoURI, {
      dbName: DB_NAME,
      serverSelectionTimeoutMS: 10000,
    });

    console.log(
      `[Database] MongoDB Connected: ${conn.connection.host} (Database: ${conn.connection.name})`
    );
    return true;
  } catch (error) {
    console.error(`[Database] MongoDB connection failed: ${error.message}`);
    throw error;
  }
}

// Connection lifecycle listeners (no credentials or URI logged)
mongoose.connection.on('disconnected', () => {
  console.warn('[Database] MongoDB disconnected.');
});

mongoose.connection.on('error', (err) => {
  console.error(`[Database] MongoDB runtime error: ${err.message}`);
});

module.exports = {
  connectDB,
  getDatabaseStatus,
  DB_NAME,
};

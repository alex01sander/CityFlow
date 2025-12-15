import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Global setup/teardown for tests
 */

beforeAll(async () => {
  // Ensure MongoDB is running; tests will use real DB from .env
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/cityflow-test';
  try {
    await mongoose.connect(mongoUri);
    console.log('✓ Connected to MongoDB for tests');
  } catch (err) {
    console.error('✗ Failed to connect to MongoDB:', err);
    throw err;
  }
});

afterAll(async () => {
  try {
    await mongoose.connection.close();
    console.log('✓ Disconnected from MongoDB');
  } catch (err) {
    console.error('✗ Error closing MongoDB connection:', err);
  }
});

/**
 * Clean up test collections after each test suite
 */
export const cleanupCollections = async () => {
  if (mongoose.connection.readyState === 1) {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  }
};


import dotenv from 'dotenv';
import app from './app.js';
import { testDatabaseConnection } from './config/database.js';
dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await testDatabaseConnection();

    console.log('Database connection successful.');

    app.listen(PORT, () => {
      console.log(`ProDesk server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

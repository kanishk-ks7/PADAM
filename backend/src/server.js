import 'dotenv/config';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
      throw new Error(
        'JWT_SECRET must be set in environment variables (minimum 16 characters).'
      );
    }

    const { mode } = await connectDB(process.env.MONGODB_URI);
    console.log(
      mode === 'embedded'
        ? 'Connected to embedded local MongoDB (persisted in backend/.mongo-data)'
        : 'Connected to MongoDB'
    );

    const server = app.listen(PORT, () => {
      console.log(`PADAM API listening on port ${PORT}`);
    });

    const shutdown = async () => {
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Failed to start PADAM API:', error.message);
    process.exit(1);
  }
}

startServer();

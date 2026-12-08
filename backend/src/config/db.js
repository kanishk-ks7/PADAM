import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';

let embeddedMongoServer = null;

export async function connectDB(uri) {
  mongoose.set('strictQuery', true);

  if (process.env.USE_EMBEDDED_MONGO === 'true') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.resolve(process.cwd(), '.mongo-data');
    fs.mkdirSync(dbPath, { recursive: true });

    embeddedMongoServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'padam',
        dbPath,
        storageEngine: 'wiredTiger',
      },
    });

    const embeddedUri = embeddedMongoServer.getUri('padam');
    const connection = await mongoose.connect(embeddedUri);
    return { connection, mode: 'embedded' };
  }

  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  const connection = await mongoose.connect(uri);
  return { connection, mode: 'external' };
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (embeddedMongoServer) {
    await embeddedMongoServer.stop();
    embeddedMongoServer = null;
  }
}

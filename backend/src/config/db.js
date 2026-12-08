import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';

let embeddedMongoServer = null;

export async function connectDB(uri) {
  mongoose.set('strictQuery', true);

  if (process.env.USE_EMBEDDED_MONGO === 'true') {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'USE_EMBEDDED_MONGO cannot be enabled in production. Provide a MongoDB Atlas MONGODB_URI instead.'
      );
    }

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
    return { connection, mode: 'embedded', host: connection.connection.host };
  }

  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });
  return { connection, mode: 'external', host: connection.connection.host };
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (embeddedMongoServer) {
    await embeddedMongoServer.stop();
    embeddedMongoServer = null;
  }
}

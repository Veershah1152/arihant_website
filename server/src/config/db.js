import mongoose from 'mongoose';

let memoryServer = null;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  const useMemory = process.env.USE_IN_MEMORY_DB === 'true';

  if (uri && !useMemory) {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`[DB] Connected to MongoDB Atlas: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  }

  if (useMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri('arihant_gifts');
    const conn = await mongoose.connect(memUri);
    console.log(`[DB] Connected to ephemeral MongoDB Memory Server: ${memUri}`);
    return conn;
  }

  throw new Error(
    'MONGODB_URI is not configured. Add your MongoDB Atlas URI in server/.env (or set USE_IN_MEMORY_DB=true for local offline preview).'
  );
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

import dns from 'dns';
import mongoose from 'mongoose';

let memoryServer = null;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  const useMemory = process.env.USE_IN_MEMORY_DB === 'true';

  if (uri && !useMemory) {
    let conn;
    try {
      conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
      });
    } catch (err) {
      if (
        uri.startsWith('mongodb+srv://') &&
        (err?.code === 'ECONNREFUSED' || err?.syscall === 'querySrv')
      ) {
        console.warn('[DB] Local DNS refused SRV lookup; retrying via 8.8.8.8 / 1.1.1.1...');
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 10000,
        });
      } else {
        throw err;
      }
    }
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

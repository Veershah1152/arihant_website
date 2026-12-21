import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seedData.js';

const run = async () => {
  await connectDB();
  await seedDatabase({ silent: false });
  await disconnectDB();
  process.exit(0);
};

run().catch((err) => {
  console.error('[SEED ERROR]', err);
  process.exit(1);
});

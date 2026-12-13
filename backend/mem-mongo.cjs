// Local-only helper: starts an in-memory MongoDB on a fixed port so the real
// API server (which reads MONGO_URI) can run without Docker/a local mongod.
const { MongoMemoryServer } = require('mongodb-memory-server');

async function main() {
  const server = await MongoMemoryServer.create({
    instance: { port: 27017, dbName: 'event-ticket-booking' },
  });
  console.log('MEM_MONGO_READY ' + server.getUri());
  // Keep the process alive until killed.
  process.on('SIGINT', async () => {
    await server.stop();
    process.exit(0);
  });
  process.on('SIGTERM', async () => {
    await server.stop();
    process.exit(0);
  });
  setInterval(() => {}, 1 << 30);
}

main().catch((err) => {
  console.error('MEM_MONGO_FAILED', err);
  process.exit(1);
});

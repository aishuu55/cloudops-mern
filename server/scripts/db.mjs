import { mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server-core';

const dbPath = join(process.env.LOCALAPPDATA || homedir(), 'CloudOps', 'mongo-data');
await mkdir(dbPath, { recursive: true });
const mongo = await MongoMemoryServer.create({
  instance: { launchTimeout: 90000, ip: '127.0.0.1', port: 27017, dbPath, storageEngine: 'wiredTiger' },
  portGeneration: false
});
console.log('Local MongoDB ready at', mongo.getUri('cloudops'), 'using', dbPath);
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => mongo.stop({ doCleanup: false }));
}

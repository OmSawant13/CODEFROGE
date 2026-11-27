const fs = require('fs');
const os = require('os');
const path = require('path');
const net = require('net');
const { spawn } = require('child_process');
const mongoose = require('mongoose');

let mongodProcess = null;
let mongoServer = null;
let tempDbPath = null;

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

function waitForPort(port, host = '127.0.0.1', timeoutMs = 15000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const socket = net.createConnection({ port, host });
      socket.once('connect', () => {
        socket.end();
        resolve();
      });
      socket.once('error', () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Timed out waiting for mongod on port ${port}`));
        } else {
          setTimeout(attempt, 100);
        }
      });
    };
    attempt();
  });
}

beforeAll(async () => {
  if (process.env.TEST_MONGODB_URI) {
    await mongoose.connect(process.env.TEST_MONGODB_URI);
    return;
  }

  const localMongod = ['/opt/homebrew/bin/mongod', '/usr/local/bin/mongod'].find((p) =>
    fs.existsSync(p)
  );

  if (localMongod) {
    const port = await getFreePort();
    tempDbPath = fs.mkdtempSync(path.join(os.tmpdir(), 'codeforge-test-db-'));
    mongodProcess = spawn(
      localMongod,
      ['--dbpath', tempDbPath, '--port', String(port), '--bind_ip', '127.0.0.1', '--quiet'],
      { stdio: 'ignore' }
    );
    await waitForPort(port);
    await mongoose.connect(`mongodb://127.0.0.1:${port}/codeforge_test`);
    return;
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongodProcess) {
    mongodProcess.kill('SIGTERM');
    await new Promise((resolve) => mongodProcess.once('exit', resolve));
  }
  if (tempDbPath && fs.existsSync(tempDbPath)) {
    fs.rmSync(tempDbPath, { recursive: true, force: true });
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});

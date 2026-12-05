const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const app = require('./app');
const { env, validateEnv } = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const { setIO } = require('./config/socket');
const { isSandboxAvailable, reapOrphanSandboxes } = require('./judge/sandbox');

async function startServer() {
  validateEnv();
  await connectDB();
  console.log('Connected to MongoDB');

  if (env.judgeMode === 'process') {
    console.log('Code judge ready (process runner mode)');
  } else if (await isSandboxAvailable()) {
    const reaped = await reapOrphanSandboxes();
    console.log(`Code sandbox ready${reaped ? ` (removed ${reaped} orphaned containers)` : ''}`);
  } else {
    console.warn(
      'WARNING: code sandbox unavailable. Start Docker and run `npm run sandbox:build`; ' +
        'Run/Submit will return Internal Error until then.'
    );
  }

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: env.corsOrigin,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, env.jwtAccessSecret);
        socket.userId = decoded.sub;
      } catch (_err) {
        // Allow public contest spectators even if token expired
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    socket.on('contest:join', (contestId) => {
      if (typeof contestId === 'string' && /^[0-9a-fA-F]{24}$/.test(contestId)) {
        socket.join(`contest:${contestId}`);
      }
    });

    socket.on('contest:leave', (contestId) => {
      if (typeof contestId === 'string') {
        socket.leave(`contest:${contestId}`);
      }
    });
  });

  setIO(io);

  server.listen(env.port, () => {
    console.log(`CodeForge API listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    io.close();
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('Failed to start CodeForge server:', err);
  process.exit(1);
});

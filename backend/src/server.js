const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config();
const http = require('http');
const connectDB = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 5000;

let server;

const start = async () => {
  try {
    await connectDB();
    require('./utils/scheduler').start();
    server = http.createServer(app);

    // Handle listen errors (e.g. EADDRINUSE) instead of crashing with an
    // unhandled 'error' event. This happens when another backend instance
    // (an orphaned `npm run dev` / `node src/server.js` process) is already
    // holding the port.
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(
          `EADDRINUSE: port ${PORT} is already in use.\n` +
            `Another backend instance is already running on port ${PORT}.\n` +
            `Stop the other instance (or run it on a different PORT) and retry.`
        );
      } else {
        console.error('Server error:', err);
      }
      process.exit(1);
    });

    server.listen(PORT, () => {
      console.log(`Backend running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

// Graceful shutdown: close the HTTP server and drop the DB connection so
// nodemon restarts (or manual Ctrl+C) never leave a socket in TIME_WAIT
// holding the port.
const shutdown = (signal) => {
  if (!server) return process.exit(0);
  console.log(`${signal} received, shutting down gracefully...`);
  server.close(() => {
    const mongoose = require('mongoose');
    mongoose.connection
      .close(false)
      .catch(() => {})
      .finally(() => process.exit(0));
  });
  // Force-exit if connections keep the server open for too long.
  setTimeout(() => process.exit(0), 5000).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();


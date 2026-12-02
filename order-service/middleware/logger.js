const crypto = require('crypto'); // KEEP: built-in Node.js module

const requestLogger = (req, res, next) => {
  const requestId = crypto.randomUUID(); // KEEP: generate unique request ID
  req.requestId = requestId; // KEEP: attach to request
  console.log(`[${new Date().toISOString()}] [ID:${requestId}] ${req.method} ${req.url}`);
  res.setHeader('X-Request-Id', requestId); // KEEP: expose ID to client
  next(); // KEEP: allow request to proceed
};

module.exports = requestLogger; // KEEP: match app.js import
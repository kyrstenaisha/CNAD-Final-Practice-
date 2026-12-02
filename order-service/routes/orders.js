const express = require('express');
const router = express.Router(); // KEEP

// CHANGE: Domain's array name; use SAME name for push, filter and response
const orders = [];
let nextId = 1; // CHANGE: Match resource ID requirements

// KEEP: API key middleware, unless header/config names differ
const checkApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (!process.env.API_SECRET || apiKey !== process.env.API_SECRET) {
    return res.status(403).json({ message: 'Forbidden: Invalid API Key' });
  }
  next();
};

// KEEP: Relative path '/' because app.js mounts /api/orders
router.post('/', checkApiKey, (req, res) => {
  // CHANGE: All body field names must match the question
  const { userId, productId, quantity } = req.body || {};

  // CHANGE: Required fields and error message
  if (!userId || !productId || quantity === undefined) {
    return res.status(400).json({ message: 'userId, productId and quantity are required' });
  }

  // CHANGE: Numeric field and validation rules; this requires positive integer
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ message: 'Quantity must be a positive integer' });
  }

  // CHANGE: Object name, ID format and fields
  const newOrder = { id: nextId++, userId, productId, quantity };
  orders.push(newOrder); // CHANGE: SAME array and object names as above
  res.status(201).json(newOrder); // CHANGE: Return the newly created object
});

// Public GET /api/orders or /api/orders?userId=u-100
router.get('/', (req, res) => {
  // CHANGE: Query parameter name as specified in the task
  const searchUserId = req.query.userId;

  if (searchUserId !== undefined) {
    // CHANGE: SAME array, item field and search variable; filter ALL matches
    const filteredOrders = orders.filter(order => String(order.userId) === searchUserId);
    return res.json(filteredOrders); // KEEP: return prevents a second response
  }

  res.json(orders); // CHANGE: SAME array; return all when no query
});

module.exports = router; // KEEP
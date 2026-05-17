/**
 * auth.js — JWT authentication middleware
 * Verifies Bearer token and fetches user from Postgres database.
 */

const jwt = require('jsonwebtoken');
const sql = require('../config/db');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized — no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user from Postgres (exclude password)
    const users = await sql`
      SELECT id, username, email, created_at
      FROM users
      WHERE id = ${decoded.id}
      LIMIT 1
    `;

    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Not authorized — user not found' });
    }

    req.user = users[0];
    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    return res.status(401).json({ success: false, message: 'Not authorized — invalid or expired token' });
  }
};

module.exports = { protect };

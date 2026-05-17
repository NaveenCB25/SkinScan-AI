/**
 * authController.js — Handles user registration and login
 * Uses Postgres directly instead of Supabase client.
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const sql = require('../config/db');

// Helper: sign JWT token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide username, email, and password' });
    }
    if (username.length < 3) {
      return res.status(400).json({ success: false, message: 'Username must be at least 3 characters' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    // Check for existing email
    const existingEmail = await sql`
      SELECT id FROM users WHERE email = ${email.toLowerCase()} LIMIT 1
    `;

    if (existingEmail.length > 0) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    // Check for existing username
    const existingUsername = await sql`
      SELECT id FROM users WHERE username = ${username} LIMIT 1
    `;

    if (existingUsername.length > 0) {
      return res.status(409).json({ success: false, message: 'Username is already taken' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user into Postgres
    const insertedUsers = await sql`
      INSERT INTO users (username, email, password)
      VALUES (${username}, ${email.toLowerCase()}, ${hashedPassword})
      RETURNING id, username, email, created_at
    `;

    const user = insertedUsers[0];

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        token: generateToken(user.id),
      },
    });
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and return JWT token
 * @access  Public
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // Find user by email (include password for comparison)
    const users = await sql`
      SELECT id, username, email, password
      FROM users
      WHERE email = ${email.toLowerCase()}
      LIMIT 1
    `;

    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const user = users[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        token: generateToken(user.id),
      },
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

module.exports = { register, login };

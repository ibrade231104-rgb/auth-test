const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const { findUserByEmail, users } = require('../config/DB');

const router = express.Router();
const JWT_SECRET = 'SECRET_123';

// POST /register
router.post('/register', [
  body('email').notEmpty().isEmail(),
  body('password').notEmpty().isLength({ min: 8 })
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const err = new Error('Invalid input');
      err.status = 400;
      err.details = errors.array();
      return next(err);
    }

    const { email, password } = req.body;

    const existingUser = findUserByEmail(email);
    if (existingUser) {
      const err = new Error('User already exists');
      err.status = 409;
      return next(err);
    }

    const newUser = { id: Date.now(), email, password };
    users.push(newUser);

    console.log('=== New User Registered ===');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log('===========================');

    res.status(201).json({ message: 'Registration successful' });

  } catch (err) {
    next(err);
  }
});

// POST /login
router.post('/login', [
  body('email').notEmpty().isEmail(),
  body('password').notEmpty().isLength({ min: 8 })
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const err = new Error('Invalid input');
      err.status = 400;
      err.details = errors.array();
      return next(err);
    }

    const { email, password } = req.body;

    const user = findUserByEmail(email);
    if (!user) {
      const err = new Error('Invalid email or password');
      err.status = 401;
      return next(err);
    }

    if (user.password !== password) {
      const err = new Error('Invalid email or password');
      err.status = 401;
      return next(err);
    }

    const token = jwt.sign({ email: user.email }, JWT_SECRET, { expiresIn: '1h' });

    res.status(200).json({ message: 'Login successful', token });

  } catch (err) {
    next(err);
  }
});

// POST /verify
router.post('/verify', async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const err = new Error('No token provided');
      err.status = 401;
      return next(err);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    res.status(200).json({ message: 'Token is valid', payload: decoded });

  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      err.status = 401;
      err.message = 'Token has expired';
    } else if (err.name === 'JsonWebTokenError') {
      err.status = 401;
      err.message = 'Invalid token';
    }
    next(err);
  }
});

module.exports = router;
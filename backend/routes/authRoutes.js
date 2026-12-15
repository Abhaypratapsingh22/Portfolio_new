const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { verifyAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

const safeCompare = (a, b) => {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
};

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const jwtSecret = process.env.JWT_SECRET;

  if (!adminEmail || !adminPassword || !jwtSecret) {
    return res.status(500).json({ message: 'Admin authentication is not configured on the server.' });
  }

  const emailMatches = safeCompare(email.trim().toLowerCase(), adminEmail.trim().toLowerCase());
  const passwordMatches = adminPassword.startsWith('$2')
    ? await bcrypt.compare(password, adminPassword)
    : safeCompare(password, adminPassword);

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const token = jwt.sign(
    { email: adminEmail.trim().toLowerCase(), role: 'admin' },
    jwtSecret,
    { expiresIn: '7d' }
  );

  return res.status(200).json({ token });
});

router.get('/verify', verifyAdmin, (req, res) => {
  return res.status(200).json({ valid: true });
});

module.exports = router;

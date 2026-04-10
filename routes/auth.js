import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'karevo-secret-key-2024';

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, role, specialty, licenseNumber } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Generate unique Health Passport ID - 10 digits + 2 alphabets
    const generateHealthPassportId = () => {
      // Generate 10 random digits
      const digits = '0123456789';
      let numericPart = '';
      for (let i = 0; i < 10; i++) {
        numericPart += digits.charAt(Math.floor(Math.random() * digits.length));
      }
      // Generate 2 random alphabets
      const alphabets = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      let alphaPart = '';
      for (let i = 0; i < 2; i++) {
        alphaPart += alphabets.charAt(Math.floor(Math.random() * alphabets.length));
      }
      return `KHP${numericPart}${alphaPart}`;
    };

    // Create user
    const user = new User({
      email,
      password,
      name,
      role: role || 'patient',
      specialty: role === 'provider' ? specialty : null,
      licenseNumber: role === 'provider' ? licenseNumber : null,
      healthPassportId: generateHealthPassportId()
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: user.toJSON()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if active
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: user.toJSON()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current user
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user.toJSON());
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
});

// Update profile
router.put('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const updates = req.body;

    // Don't allow role change through this endpoint
    delete updates.role;
    delete updates.password;

    const user = await User.findByIdAndUpdate(
      decoded.id,
      updates,
      { new: true }
    );

    res.json(user.toJSON());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

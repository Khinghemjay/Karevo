import express from 'express';
import jwt from 'jsonwebtoken';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'karevo-secret-key-2024';

// Middleware to verify token
const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Get all appointments (filtered by role)
router.get('/', auth, async (req, res) => {
  try {
    const { status, date } = req.query;
    let query = {};

    if (req.user.role === 'patient') {
      query.userId = req.user.id;
    } else if (req.user.role === 'provider') {
      query.providerId = req.user.id;
    }
    // Admin sees all

    if (status) query.status = status;
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    const appointments = await Appointment.find(query)
      .populate('userId', 'name email phone')
      .populate('providerId', 'name specialty')
      .sort({ date: 1, time: 1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single appointment
router.get('/:id', auth, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate('providerId', 'name specialty');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check authorization
    if (req.user.role === 'patient' && appointment.userId._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create appointment (with Socket.io real-time update)
router.post('/', auth, async (req, res) => {
  try {
    const { providerId, date, time, reason, isEmergency } = req.body;

    // Get io from request (passed from server.js)
    const io = req.app.get('io');

    const appointment = new Appointment({
      userId: req.user.id,
      providerId,
      date,
      time,
      reason,
      isEmergency: isEmergency || false,
      status: 'pending'
    });

    await appointment.save();

    // Populate for response
    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('userId', 'name email')
      .populate('providerId', 'name specialty');

    // Emit real-time event to admin and providers
    if (io) {
      io.to('admin').emit('appointment:new', populatedAppointment);
      io.to('provider').emit('appointment:new', populatedAppointment);
    }

    res.status(201).json(populatedAppointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update appointment
router.put('/:id', auth, async (req, res) => {
  try {
    const { status, notes, diagnosis, prescription } = req.body;
    const io = req.app.get('io');

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check authorization
    if (req.user.role === 'patient' && appointment.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Update fields
    if (status) appointment.status = status;
    if (notes !== undefined) appointment.notes = notes;
    if (diagnosis !== undefined) appointment.diagnosis = diagnosis;
    if (prescription) appointment.prescription = prescription;

    await appointment.save();

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('userId', 'name email')
      .populate('providerId', 'name specialty');

    // Emit real-time update
    if (io) {
      io.to('admin').emit('appointment:updated', populatedAppointment);
      io.to('provider').emit('appointment:updated', populatedAppointment);
      io.to(`user:${appointment.userId}`).emit('appointment:updated', populatedAppointment);
    }

    res.json(populatedAppointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Cancel appointment
router.delete('/:id', auth, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check authorization
    if (req.user.role === 'patient' && appointment.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('appointment:cancelled', appointment._id);
      io.to('provider').emit('appointment:cancelled', appointment._id);
    }

    res.json({ message: 'Appointment cancelled' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get available time slots for a provider
router.get('/slots/:providerId', auth, async (req, res) => {
  try {
    const { date } = req.query;
    
    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);

    // Get existing appointments for that day
    const existingAppointments = await Appointment.find({
      providerId: req.params.providerId,
      date: { $gte: startDate, $lt: endDate },
      status: { $in: ['pending', 'confirmed'] }
    });

    // Generate time slots (9 AM to 5 PM, 30 min intervals)
    const allSlots = [];
    for (let hour = 9; hour < 17; hour++) {
      allSlots.push(`${hour.toString().padStart(2, '0')}:00`);
      allSlots.push(`${hour.toString().padStart(2, '0')}:30`);
    }

    // Remove booked slots
    const bookedSlots = existingAppointments.map(a => a.time);
    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));

    res.json(availableSlots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

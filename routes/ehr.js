import express from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import EHR from '../models/EHR.js';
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

// Get user's EHR
router.get('/', auth, async (req, res) => {
  try {
    let ehr = await EHR.findOne({ userId: req.user.id });

    // If no EHR exists, create one
    if (!ehr) {
      ehr = new EHR({ userId: req.user.id });
      await ehr.save();
    }

    // Patients can only see their own EHR
    if (req.user.role === 'patient') {
      return res.json(ehr);
    }

    // Providers and admins can view patient EHR with userId query
    const { userId } = req.query;
    if (userId && (req.user.role === 'provider' || req.user.role === 'admin')) {
      ehr = await EHR.findOne({ userId });
      if (!ehr) {
        return res.status(404).json({ message: 'EHR not found' });
      }
    }

    res.json(ehr);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add visit record (provider only)
router.post('/visit', auth, async (req, res) => {
  try {
    if (req.user.role !== 'provider' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only providers can add visit records' });
    }

    const { userId, visitData } = req.body;

    let ehr = await EHR.findOne({ userId });
    if (!ehr) {
      ehr = new EHR({ userId });
    }

    const provider = await User.findById(req.user.id);
    
    ehr.visits.push({
      ...visitData,
      providerId: req.user.id,
      providerName: provider?.name,
      specialty: provider?.specialty
    });

    await ehr.save();
    res.json(ehr);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update allergies
router.put('/allergies', auth, async (req, res) => {
  try {
    const { allergies } = req.body;

    let ehr = await EHR.findOne({ userId: req.user.id });
    if (!ehr) {
      ehr = new EHR({ userId: req.user.id, allergies });
    } else {
      ehr.allergies = allergies;
    }

    await ehr.save();
    res.json(ehr);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update medications
router.put('/medications', auth, async (req, res) => {
  try {
    const { medications } = req.body;

    let ehr = await EHR.findOne({ userId: req.user.id });
    if (!ehr) {
      ehr = new EHR({ userId: req.user.id, medications });
    } else {
      ehr.medications = medications;
    }

    await ehr.save();
    res.json(ehr);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update conditions
router.put('/conditions', auth, async (req, res) => {
  try {
    const { conditions } = req.body;

    let ehr = await EHR.findOne({ userId: req.user.id });
    if (!ehr) {
      ehr = new EHR({ userId: req.user.id, conditions });
    } else {
      ehr.conditions = conditions;
    }

    await ehr.save();
    res.json(ehr);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get health passport by healthPassportId (public read-only)
router.get('/passport/:healthPassportId', async (req, res) => {
  try {
    const { healthPassportId } = req.params;

    // Find user by healthPassportId
    const user = await User.findOne({ healthPassportId });
    if (!user) {
      return res.status(404).json({ message: 'Health Passport not found' });
    }

    // Get EHR data
    const ehr = await EHR.findOne({ userId: user._id });

    // Return sanitized public health passport data
    const publicData = {
      healthPassportId: user.healthPassportId,
      isVerified: user.isVerified,
      name: user.name,
      bloodType: user.bloodType,
      allergies: ehr?.allergies || [],
      emergencyContact: user.emergencyContact,
      // Only show critical medical info for emergency access
      criticalConditions: ehr?.conditions?.filter(c => 
        c.status === 'Active' || c.status === 'Managed'
      ) || [],
      activeMedications: ehr?.medications?.filter(m => m.isActive) || []
    };

    res.json(publicData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Generate shareable link for health passport
router.post('/share', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate a unique share token
    const shareToken = crypto.randomBytes(32).toString('hex');
    
    // Store share token (you could add this to user model or separate collection)
    // For now, return the health passport ID as the share key
    res.json({
      shareUrl: `/health-passport/${user.healthPassportId}`,
      healthPassportId: user.healthPassportId,
      qrCodeData: `karevo://passport/${user.healthPassportId}`
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verify health passport (admin only)
router.post('/verify/:userId', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can verify health passports' });
    }

    const { userId } = req.params;
    const user = await User.findByIdAndUpdate(
      userId,
      { isVerified: true },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'Health Passport verified', user: user.toJSON() });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all patients EHR (admin only) - NEW ENDPOINT
router.get('/patients/all', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can access all patient records' });
    }

    const patients = await User.find({ role: 'patient' }).select('name email healthPassportId isVerified createdAt');
    
    // Get EHR for each patient
    const patientsWithEHR = await Promise.all(
      patients.map(async (patient) => {
        const ehr = await EHR.findOne({ userId: patient._id });
        return {
          patient: patient.toJSON(),
          ehr: ehr || null
        };
      })
    );

    res.json(patientsWithEHR);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get specific patient EHR by health passport ID (admin only) - NEW ENDPOINT
router.get('/patient/:healthPassportId', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can access patient records' });
    }

    const { healthPassportId } = req.params;
    
    const patient = await User.findOne({ healthPassportId, role: 'patient' });
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const ehr = await EHR.findOne({ userId: patient._id });

    res.json({
      patient: patient.toJSON(),
      ehr: ehr || null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

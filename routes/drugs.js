import express from 'express';
import jwt from 'jsonwebtoken';
import Drug from '../models/Drug.js';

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

// Verify a drug
router.post('/verify', auth, async (req, res) => {
  try {
    const { name, batchNumber, manufacturer } = req.body;
    const io = req.app.get('io');

    // Check if drug exists in database
    const drug = await Drug.findOne({ 
      name: { $regex: new RegExp(name, 'i') },
      batchNumber
    });

    let result;
    if (drug) {
      // Check if expired or recalled
      if (new Date(drug.expiryDate) < new Date()) {
        result = { 
          status: 'expired', 
          drug,
          message: 'Drug has expired'
        };
      } else if (drug.status === 'recalled' || drug.isCounterfeit) {
        result = { 
          status: 'invalid', 
          drug,
          message: 'Drug has been recalled or flagged as counterfeit'
        };
      } else {
        result = { 
          status: 'valid', 
          drug,
          message: 'Drug is verified and safe to use'
        };
      }
    } else {
      // Drug not found in database - could be counterfeit
      result = { 
        status: 'unknown', 
        message: 'Drug not found in database. Please verify with manufacturer.'
      };
    }

    // Log verification
    const verificationLog = {
      name,
      batchNumber,
      manufacturer,
      status: result.status,
      verifiedBy: req.user.id,
      verifiedAt: new Date()
    };

    // Emit real-time event to admin
    if (io) {
      io.to('admin').emit('drug:verification', verificationLog);
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Report counterfeit drug
router.post('/report', auth, async (req, res) => {
  try {
    const { name, batchNumber, manufacturer, location, reason } = req.body;
    const io = req.app.get('io');

    const drug = new Drug({
      name,
      batchNumber: batchNumber || 'UNKNOWN',
      manufacturer: manufacturer || 'Unknown',
      expiryDate: new Date(),
      isCounterfeit: true,
      status: 'invalid',
      location,
      reportReason: reason,
      reportedBy: req.user.id
    });

    await drug.save();

    // Emit alert to admin
    if (io) {
      io.to('admin').emit('drug:alert', {
        type: 'counterfeit_report',
        drug: drug.toObject(),
        reportedBy: req.user.id,
        location
      });
    }

    res.status(201).json({ 
      message: 'Report submitted. Thank you for helping combat counterfeit drugs.',
      drug
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all drugs (admin)
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'pharmacist') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { status, search } = req.query;
    let query = {};

    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { batchNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const drugs = await Drug.find(query)
      .populate('verifiedBy', 'name')
      .populate('reportedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(drugs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add new drug to database (admin/pharmacist)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'pharmacist') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const drug = new Drug({
      ...req.body,
      verifiedBy: req.user.id,
      verifiedAt: new Date()
    });

    await drug.save();
    res.status(201).json(drug);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get drug statistics (admin)
router.get('/stats', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const stats = await Drug.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = await Drug.countDocuments();
    const counterfeit = await Drug.countDocuments({ isCounterfeit: true });

    res.json({
      total,
      counterfeit,
      byStatus: stats
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

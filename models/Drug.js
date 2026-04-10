import mongoose from 'mongoose';

const drugSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  manufacturer: {
    type: String,
    required: true
  },
  batchNumber: {
    type: String,
    required: true
  },
  expiryDate: {
    type: Date,
    required: true
  },
  activeIngredients: [{
    name: String,
    amount: String
  }],
  dosage: {
    type: String
  },
  form: {
    type: String,
    enum: ['tablet', 'capsule', 'liquid', 'injection', 'cream', 'other'],
    default: 'tablet'
  },
  status: {
    type: String,
    enum: ['valid', 'invalid', 'expired', 'recalled'],
    default: 'valid'
  },
  location: {
    type: String
  },
  verifiedAt: {
    type: Date,
    default: null
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reportReason: {
    type: String
  },
  isCounterfeit: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

drugSchema.index({ name: 'text' });
drugSchema.index({ batchNumber: 1 });
drugSchema.index({ status: 1 });

const Drug = mongoose.model('Drug', drugSchema);
export default Drug;

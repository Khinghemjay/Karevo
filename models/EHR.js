import mongoose from 'mongoose';

const ehrSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  visits: [{
    date: {
      type: Date,
      default: Date.now
    },
    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    providerName: String,
    specialty: String,
    chiefComplaint: String,
    diagnosis: String,
    notes: String,
    vitalSigns: {
      bloodPressure: String,
      heartRate: Number,
      temperature: Number,
      respiratoryRate: Number,
      weight: Number,
      height: Number
    },
    prescription: [{
      medicine: String,
      dosage: String,
      frequency: String,
      duration: String,
      instructions: String
    }],
    labResults: [{
      testName: String,
      result: String,
      unit: String,
      referenceRange: String,
      date: Date
    }],
    followUp: {
      required: Boolean,
      date: Date,
      notes: String
    }
  }],
  allergies: [{
    allergen: String,
    reaction: String,
    severity: String
  }],
  medications: [{
    name: String,
    dosage: String,
    frequency: String,
    startDate: Date,
    endDate: Date,
    prescribedBy: String,
    isActive: Boolean
  }],
  immunizations: [{
    vaccine: String,
    date: Date,
    provider: String,
    nextDose: Date
  }],
  conditions: [{
    name: String,
    diagnosedDate: Date,
    status: String,
    notes: String
  }],
  familyHistory: [{
    condition: String,
    relationship: String,
    notes: String
  }]
}, {
  timestamps: true
});

ehrSchema.index({ userId: 1 });

const EHR = mongoose.model('EHR', ehrSchema);
export default EHR;

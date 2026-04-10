import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  },
  notes: {
    type: String,
    default: null
  },
  diagnosis: {
    type: String,
    default: null
  },
  prescription: [{
    medicine: String,
    dosage: String,
    frequency: String,
    duration: String
  }],
  isEmergency: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

appointmentSchema.index({ userId: 1, date: 1 });
appointmentSchema.index({ providerId: 1, date: 1 });
appointmentSchema.index({ status: 1 });

const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;

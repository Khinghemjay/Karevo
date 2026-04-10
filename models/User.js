import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['patient', 'provider', 'pharmacist', 'admin'],
    default: 'patient'
  },
  specialty: {
    type: String,
    default: null
  },
  licenseNumber: {
    type: String,
    default: null
  },
  dateOfBirth: {
    type: Date,
    default: null
  },
  phone: {
    type: String,
    default: null
  },
  address: {
    type: String,
    default: null
  },
  avatar: {
    type: String,
    default: null
  },
  bloodType: {
    type: String,
    default: null
  },
  allergies: [{
    type: String
  }],
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  // Health Passport ID - Unique identifier for health records
  healthPassportId: {
    type: String,
    unique: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

// Generate unique Health Passport ID - 10 digits + 2 alphabets
userSchema.methods.generateHealthPassportId = function() {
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

const User = mongoose.model('User', userSchema);
export default User;

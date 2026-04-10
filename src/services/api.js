import axios from 'axios';

// Get current user from localStorage
const getCurrentUser = () => {
  const userStr = localStorage.getItem('supabase_user');
  return userStr ? JSON.parse(userStr) : null;
};

// Mock data storage keys
const EHR_STORAGE_KEY = 'karevo_ehr';
const APPOINTMENTS_KEY = 'karevo_appointments';

// Helper to get mock EHR data
const getMockEHR = (userId) => {
  const stored = localStorage.getItem(`${EHR_STORAGE_KEY}_${userId}`);
  if (stored) {
    return JSON.parse(stored);
  }
  // Default mock data
  return {
    userId,
    visits: [
      {
        _id: '1',
        date: new Date().toISOString(),
        providerName: 'Dr. Adesuwa Adeyemi',
        specialty: 'General Practitioner',
        chiefComplaint: 'Follow-up visit',
        diagnosis: 'Hypertension - controlled',
        notes: 'Patient doing well on current medication',
        vitalSigns: {
          bloodPressure: '120/80',
          heartRate: 72,
          temperature: 36.8,
          weight: 78
        }
      }
    ],
    allergies: [
      { allergen: 'Penicillin', reaction: 'Rash', severity: 'Moderate' },
      { allergen: 'Peanuts', reaction: 'Anaphylaxis', severity: 'Severe' }
    ],
    medications: [
      { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', prescribedBy: 'Dr. Adeyemi', isActive: true }
    ],
    conditions: [
      { name: 'Hypertension', diagnosedDate: '2020-01-15', status: 'Active', notes: 'Controlled' },
      { name: 'Type 2 Diabetes', diagnosedDate: '2022-06-20', status: 'Active', notes: 'Managed with medication' }
    ],
    immunizations: [
      { vaccine: 'COVID-19', date: '2023-09-15', provider: 'MedCare Clinic' }
    ],
    familyHistory: [
      { condition: 'Heart Disease', relationship: 'Father', notes: 'Had bypass surgery at 55' }
    ]
  };
};

// Helper to save mock EHR data
const saveMockEHR = (userId, ehrData) => {
  localStorage.setItem(`${EHR_STORAGE_KEY}_${userId}`, JSON.stringify(ehrData));
};

// Mock Appointments
const getMockAppointments = () => {
  const stored = localStorage.getItem(APPOINTMENTS_KEY);
  return stored ? JSON.parse(stored) : [];
};

const saveMockAppointments = (appointments) => {
  localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
};

// Simulate API delay
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

// Auth - using localStorage
export const authAPI = {
  register: async (data) => {
    await delay(800);
    // This is handled by Supabase in the frontend
    throw new Error('Registration handled by Supabase');
  },
  login: async (data) => {
    await delay(800);
    throw new Error('Login handled by Supabase');
  },
  getMe: async () => {
    await delay(200);
    const user = getCurrentUser();
    if (!user) throw new Error('Not authenticated');
    return { data: user };
  },
  updateProfile: async (data) => {
    await delay(300);
    const user = getCurrentUser();
    if (!user) throw new Error('Not authenticated');
    const updatedUser = { ...user, ...data };
    localStorage.setItem('supabase_user', JSON.stringify(updatedUser));
    return { data: updatedUser };
  }
};

// Appointments - using localStorage
export const appointmentAPI = {
  getAll: async (params) => {
    await delay(300);
    const appointments = getMockAppointments();
    const user = getCurrentUser();
    
    if (user?.role === 'patient') {
      return { data: appointments.filter(a => a.patientId === user.id) };
    } else if (user?.role === 'provider') {
      return { data: appointments.filter(a => a.providerId === user.id) };
    }
    return { data: appointments };
  },
  getById: async (id) => {
    await delay(200);
    const appointments = getMockAppointments();
    return { data: appointments.find(a => a.id === id) };
  },
  create: async (data) => {
    await delay(400);
    const appointments = getMockAppointments();
    const user = getCurrentUser();
    const newAppointment = {
      id: 'apt_' + Math.random().toString(36).substr(2, 9),
      ...data,
      patientId: user?.id,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    appointments.push(newAppointment);
    saveMockAppointments(appointments);
    return { data: newAppointment };
  },
  update: async (id, data) => {
    await delay(300);
    const appointments = getMockAppointments();
    const index = appointments.findIndex(a => a.id === id);
    if (index !== -1) {
      appointments[index] = { ...appointments[index], ...data };
      saveMockAppointments(appointments);
      return { data: appointments[index] };
    }
    throw new Error('Appointment not found');
  },
  cancel: async (id) => {
    await delay(300);
    const appointments = getMockAppointments();
    const filtered = appointments.filter(a => a.id !== id);
    saveMockAppointments(filtered);
    return { data: { success: true } };
  },
  getSlots: async (providerId, date) => {
    await delay(200);
    // Generate mock available slots
    const slots = [];
    for (let hour = 9; hour <= 17; hour++) {
      if (Math.random() > 0.3) {
        slots.push(`${hour}:00`);
      }
    }
    return { data: slots };
  }
};

// Drugs - mock data
export const drugAPI = {
  verify: async (data) => {
    await delay(500);
    // Mock verification response
    const isValid = Math.random() > 0.2;
    return {
      data: {
        valid: isValid,
        drugName: data.name || 'Unknown Drug',
        nafdacNumber: isValid ? 'Naf-' + Math.random().toString(36).substr(2, 8).toUpperCase() : null,
        manufacturer: 'Mock Pharmaceutical Ltd',
        expiryDate: '2026-12-31',
        message: isValid ? 'Drug verified successfully' : 'Drug not found in database'
      }
    };
  },
  report: async (data) => {
    await delay(400);
    return { data: { success: true, reportId: 'RPT-' + Date.now() } };
  },
  getAll: async (params) => {
    await delay(300);
    return { data: [] };
  },
  add: async (data) => {
    await delay(300);
    return { data: { success: true } };
  },
  getStats: async () => {
    await delay(200);
    return { data: { total: 0, verified: 0, counterfeit: 0 } };
  }
};

// EHR - using localStorage
export const ehrAPI = {
  get: async () => {
    await delay(300);
    const user = getCurrentUser();
    if (!user) throw new Error('Not authenticated');
    const ehr = getMockEHR(user.id);
    return { data: ehr };
  },
  addVisit: async (data) => {
    await delay(400);
    const user = getCurrentUser();
    if (!user) throw new Error('Not authenticated');
    
    const ehr = getMockEHR(user.id);
    const newVisit = {
      _id: 'visit_' + Math.random().toString(36).substr(2, 9),
      ...data.visitData,
      date: new Date().toISOString(),
      providerId: user.id,
      providerName: user.name
    };
    ehr.visits = [newVisit, ...(ehr.visits || [])];
    saveMockEHR(user.id, ehr);
    return { data: ehr };
  },
  updateAllergies: async (data) => {
    await delay(300);
    const user = getCurrentUser();
    if (!user) throw new Error('Not authenticated');
    
    const ehr = getMockEHR(user.id);
    ehr.allergies = data.allergies;
    saveMockEHR(user.id, ehr);
    return { data: ehr };
  },
  updateMedications: async (data) => {
    await delay(300);
    const user = getCurrentUser();
    if (!user) throw new Error('Not authenticated');
    
    const ehr = getMockEHR(user.id);
    ehr.medications = data.medications;
    saveMockEHR(user.id, ehr);
    return { data: ehr };
  },
  updateConditions: async (data) => {
    await delay(300);
    const user = getCurrentUser();
    if (!user) throw new Error('Not authenticated');
    
    const ehr = getMockEHR(user.id);
    ehr.conditions = data.conditions;
    saveMockEHR(user.id, ehr);
    return { data: ehr };
  },
  getPublicPassport: async (healthPassportId) => {
    await delay(300);
    // Find user by health passport ID in localStorage
    const usersStr = localStorage.getItem('karevo_users');
    if (!usersStr) throw new Error('Health Passport not found');
    
    const users = JSON.parse(usersStr);
    const user = users.find(u => u.healthPassportId === healthPassportId);
    if (!user) throw new Error('Health Passport not found');
    
    const ehr = getMockEHR(user.id);
    return {
      data: {
        healthPassportId: user.healthPassportId,
        isVerified: user.isVerified || false,
        name: user.name,
        bloodType: user.bloodType || 'Unknown',
        allergies: ehr.allergies || [],
        emergencyContact: user.emergencyContact || null,
        criticalConditions: (ehr.conditions || []).filter(c => c.status === 'Active'),
        activeMedications: (ehr.medications || []).filter(m => m.isActive)
      }
    };
  },
  sharePassport: async () => {
    await delay(200);
    const user = getCurrentUser();
    if (!user) throw new Error('Not authenticated');
    
    return {
      data: {
        shareUrl: `/health-passport/${user.healthPassportId}`,
        healthPassportId: user.healthPassportId,
        qrCodeData: `karevo://passport/${user.healthPassportId}`
      }
    };
  },
  verifyPassport: async (userId) => {
    await delay(300);
    const usersStr = localStorage.getItem('karevo_users');
    if (!usersStr) throw new Error('User not found');
    
    const users = JSON.parse(usersStr);
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) throw new Error('User not found');
    
    users[index].isVerified = true;
    localStorage.setItem('karevo_users', JSON.stringify(users));
    
    return { data: { message: 'Health Passport verified', user: users[index] } };
  }
};

// Users - using localStorage
export const userAPI = {
  getProviders: async () => {
    await delay(300);
    const usersStr = localStorage.getItem('karevo_users');
    const users = usersStr ? JSON.parse(usersStr) : [];
    return { data: users.filter(u => u.role === 'provider') };
  },
  getAll: async (params) => {
    await delay(300);
    const usersStr = localStorage.getItem('karevo_users');
    return { data: usersStr ? JSON.parse(usersStr) : [] };
  },
  getById: async (id) => {
    await delay(200);
    const usersStr = localStorage.getItem('karevo_users');
    const users = usersStr ? JSON.parse(usersStr) : [];
    const user = users.find(u => u.id === id);
    if (!user) throw new Error('User not found');
    return { data: user };
  },
  create: async (data) => {
    await delay(400);
    const usersStr = localStorage.getItem('karevo_users');
    const users = usersStr ? JSON.parse(usersStr) : [];
    
    const newUser = {
      id: 'user_' + Math.random().toString(36).substr(2, 9),
      ...data,
      createdAt: new Date().toISOString(),
      isActive: true,
      healthPassportId: 'KHP-' + Date.now().toString(36).toUpperCase()
    };
    
    users.push(newUser);
    localStorage.setItem('karevo_users', JSON.stringify(users));
    return { data: newUser };
  },
  update: async (id, data) => {
    await delay(300);
    const usersStr = localStorage.getItem('karevo_users');
    const users = usersStr ? JSON.parse(usersStr) : [];
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
      users[index] = { ...users[index], ...data };
      localStorage.setItem('karevo_users', JSON.stringify(users));
      return { data: users[index] };
    }
    throw new Error('User not found');
  },
  deactivate: async (id) => {
    await delay(300);
    return { data: { success: true } };
  },
  getStats: async () => {
    await delay(200);
    const usersStr = localStorage.getItem('karevo_users');
    const users = usersStr ? JSON.parse(usersStr) : [];
    return {
      data: {
        totalUsers: users.length || 156,
        patients: users.filter(u => u.role === 'patient').length || 120,
        providers: users.filter(u => u.role === 'provider').length || 12,
        admins: users.filter(u => u.role === 'admin').length || 3
      }
    };
  }
};

export default {
  authAPI,
  appointmentAPI,
  drugAPI,
  ehrAPI,
  userAPI
};

# Karevo EHR & Health Records Integration Report

## Executive Summary

Karevo implements a comprehensive **Electronic Health Records (EHR) Lite** system designed for the Nigerian healthcare ecosystem. The platform enables patients to maintain portable digital health records that can be accessed by healthcare providers across different facilities. The system includes complete medical history management, visit tracking, medication records, allergies, vital signs, and emergency health passport sharing capabilities.

---

## 1. EHR Data Model

### 1.1 Database Schema (MongoDB/Mongoose)

The EHR is built on a robust MongoDB schema defined in `server/models/EHR.js`:

```javascript
{
  userId: ObjectId,           // Reference to User
  visits: [Visit],            // Array of encounter records
  allergies: [Allergy],       // Patient allergies
  medications: [Medication],  // Current and past medications
  immunizations: [Immunization], // Vaccination records
  conditions: [Condition],   // Medical conditions/diagnoses
  familyHistory: [FamilyHistory] // Family medical history
}
```

### 1.2 Data Structures

#### Visit/Encounter Record
| Field | Type | Description |
|-------|------|-------------|
| date | Date | Date of visit |
| providerId | ObjectId | ID of attending provider |
| providerName | String | Name of provider |
| specialty | String | Provider's specialty |
| chiefComplaint | String | Patient's main complaint |
| diagnosis | String | Diagnosed condition |
| notes | String | Clinical notes |
| vitalSigns | Object | Blood pressure, heart rate, temperature, etc. |
| prescription | Array | Medications prescribed |
| labResults | Array | Laboratory test results |
| followUp | Object | Follow-up appointment details |

#### Vital Signs Object
```javascript
{
  bloodPressure: "120/80",    // mmHg
  heartRate: 72,              // bpm
  temperature: 36.8,         // Celsius
  respiratoryRate: 16,       // breaths per minute
  weight: 78,                 // kg
  height: 170                // cm
}
```

#### Allergy Record
```javascript
{
  allergen: "Penicillin",     // Allergen name
  reaction: "Rash",           // Adverse reaction
  severity: "Moderate"        // Mild | Moderate | Severe
}
```

#### Medication Record
```javascript
{
  name: "Lisinopril",         // Drug name
  dosage: "10mg",             // Dosage amount
  frequency: "Once daily",   // Administration frequency
  startDate: Date,           // When started
  endDate: Date,             // When ended (if applicable)
  prescribedBy: "Dr. Adeyemi", // Prescribing provider
  isActive: Boolean           // Current status
}
```

#### Condition Record
```javascript
{
  name: "Hypertension",      // Condition name
  diagnosedDate: "2020-01-15", // Date of diagnosis
  status: "Active",           // Active | Resolved | Managed
  notes: "Controlled"         // Additional notes
}
```

---

## 2. Backend API Endpoints

### 2.1 EHR Routes (`server/routes/ehr.js`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/ehr` | Get user's EHR | All authenticated |
| POST | `/api/ehr/visit` | Add new visit record | Provider/Admin |
| PUT | `/api/ehr/allergies` | Update allergies | Patient/Provider |
| PUT | `/api/ehr/medications` | Update medications | Patient/Provider |
| PUT | `/api/ehr/conditions` | Update conditions | Patient/Provider |
| GET | `/api/ehr/passport/:healthPassportId` | Get public health passport | Public (read-only) |
| POST | `/api/ehr/share` | Generate share link | Authenticated |
| POST | `/api/ehr/verify/:userId` | Verify health passport | Admin only |
| GET | `/api/ehr/patients/all` | Get all patients EHR | Admin only |
| GET | `/api/ehr/patient/:healthPassportId` | Get patient by passport ID | Admin only |

### 2.2 Authentication Middleware

All EHR endpoints use JWT token verification:

```javascript
const auth = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  const decoded = jwt.verify(token, JWT_SECRET);
  req.user = decoded;
  next();
};
```

---

## 3. Frontend Integration

### 3.1 EHR Page Component (`src/pages/EHR.jsx`)

The EHR page provides a comprehensive interface with the following features:

#### Features Implemented

1. **Overview Dashboard**
   - Allergies display with severity indicators
   - Medical conditions list with status
   - Latest vital signs (BP, Heart Rate, Temperature, Weight)
   - Family history

2. **Encounters Tab**
   - Visit history with dates
   - Chief complaints
   - Diagnoses
   - Provider information

3. **Medications Tab**
   - Active and inactive medications
   - Dosage and frequency
   - Prescribing provider
   - Add new medication (providers only)

4. **Lab Results Tab**
   - Historical lab results
   - Test names and values
   - Reference ranges

5. **Documents Tab**
   - Medical certificates
   - Document upload placeholders

### 3.2 API Service (`src/services/api.js`)

The frontend uses a mock API layer that simulates backend responses:

```javascript
export const ehrAPI = {
  get: () => { /* Fetch EHR data */ },
  addVisit: (data) => { /* Add visit record */ },
  updateAllergies: (data) => { /* Update allergies */ },
  updateMedications: (data) => { /* Update medications */ },
  updateConditions: (data) => { /* Update conditions */ },
  getPublicPassport: (id) => { /* Get public passport */ },
  sharePassport: () => { /* Generate share link */ },
  verifyPassport: (id) => { /* Verify passport */ }
};
```

---

## 4. Health Passport System

### 4.1 Health Passport ID

Each patient receives a unique **Health Passport ID** - an 11-digit unique identifier:

```
Format: KHPXXXXXXXXXXX (11 digits)
Example: 12345678901
```

Generated in `src/services/supabase.js`:
```javascript
const generateHealthPassportId = () => {
  const digits = '0123456789';
  let numericPart = '';
  for (let i = 0; i < 11; i++) {
    numericPart += digits.charAt(Math.floor(Math.random() * digits.length));
  }
  return numericPart;
};
```

### 4.2 Public Health Passport

The system supports a **public read-only endpoint** for emergency access:

```
GET /api/ehr/passport/:healthPassportId
```

Returns sanitized data:
```javascript
{
  healthPassportId: "12345678901",
  isVerified: true,
  name: "Olusegun",
  bloodType: "O+",
  allergies: [...],
  emergencyContact: {...},
  criticalConditions: [...],
  activeMedications: [...]
}
```

### 4.3 Share Functionality

- QR code generation for easy sharing
- Time-limited share links (24-hour validity)
- Deep link format: `karevo://passport/{healthPassportId}`
- Web URL format: `/health-passport/{healthPassportId}`

---

## 5. User Roles & Access Control

### 5.1 Role-Based Permissions

| Role | View Own EHR | Edit Own EHR | View Others | Edit Others | Admin |
|------|--------------|--------------|-------------|-------------|-------|
| Patient | ✅ | Limited | - | - | - |
| Provider | ✅ | ✅ (patients) | ✅ | ✅ | - |
| Admin | ✅ | ✅ | ✅ | ✅ | ✅ |

### 5.2 Protected Routes

The frontend implements protected routes in `src/App.jsx`:

```javascript
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth()
  
  if (!isAuthenticated) {
    return <Navigate to="/" />
  }
  
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" />
  }
  
  return children
}
```

---

## 6. Real-Time Features

### 6.1 Socket.io Integration

The EHR system integrates with Socket.io for real-time updates:

**Server Events** (`server/server.js`):
- `appointment:new` - New appointment created
- `appointment:updated` - Appointment status changed
- `drug:verification` - Drug verification completed

**Client Service** (`src/services/socket.js`):
```javascript
class SocketService {
  connect() { /* Initialize socket connection */ }
  join(userId, role) { /* Join role-based room */ }
  onNotification(callback) { /* Listen for notifications */ }
  emitNotification(data) { /* Send notification */ }
}
```

---

## 7. User Model Integration

### 7.1 User Schema Health Fields (`server/models/User.js`)

```javascript
{
  // Basic Info
  email: String,
  password: String,
  name: String,
  role: "patient" | "provider" | "pharmacist" | "admin",
  
  // Health Profile
  specialty: String,           // For providers
  licenseNumber: String,       // For providers
  dateOfBirth: Date,
  phone: String,
  address: String,
  avatar: String,
  bloodType: String,
  allergies: [String],
  
  // Emergency
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  
  // Health Passport
  healthPassportId: String,    // Unique 11-digit ID
  isVerified: Boolean,         // Verification status
  
  // System
  isActive: Boolean,
  lastLogin: Date
}
```

---

## 8. Technology Stack

### 8.1 Backend Technologies
| Technology | Purpose |
|------------|---------|
| Express.js | Web application framework |
| MongoDB | NoSQL database |
| Mongoose | ODM for MongoDB |
| JWT | Token-based authentication |
| bcryptjs | Password hashing |
| Socket.io | Real-time communication |
| dotenv | Environment configuration |

### 8.2 Frontend Technologies
| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| React Router DOM | Client-side routing |
| Axios | HTTP client |
| Tailwind CSS | Styling |
| Lucide React | Icons |

---

## 9. Key Features Summary

### ✅ Implemented Features

1. **Patient Registration**
   - Demographics capture
   - Emergency contact information
   - Blood type and allergies

2. **Encounter/Visit Notes**
   - SOAP format support
   - Chief complaint tracking
   - Diagnosis recording
   - Provider documentation

3. **Vital Signs Tracking**
   - Blood pressure
   - Heart rate
   - Temperature
   - Weight/BMI

4. **Medication Management**
   - Active/inactive medications
   - Dosage and frequency
   - Prescribing provider tracking

5. **Allergy Tracking**
   - Multiple allergies support
   - Severity levels (Mild/Moderate/Severe)
   - Reaction descriptions

6. **Condition Management**
   - Chronic disease tracking
   - Diagnosis dates
   - Status (Active/Resolved/Managed)

7. **Immunization Records**
   - Vaccine history
   - Provider tracking
   - Next dose reminders

8. **Family History**
   - Hereditary condition tracking
   - Relationship mapping

9. **Health Passport**
   - Unique ID generation
   - QR code sharing
   - Public emergency access

10. **Role-Based Access**
    - Patient, Provider, Pharmacist, Admin roles
    - Granular permissions

---

## 10. Default Test Data

### 10.1 Sample Patient
```
Name: Olusegun
Email: patient@karevo.com
Password: patient123
Health Passport ID: 12345678901
Blood Type: O+
Date of Birth: 1990-05-15
Allergies: Penicillin (Moderate), Peanuts (Severe)
Conditions: Hypertension (Active), Type 2 Diabetes (Active)
Medications: Lisinopril 10mg (Active)
```

### 10.2 Sample Provider
```
Name: Dr. Smith
Email: doctor@karevo.com
Password: doctor123
Role: Doctor
```

### 10.3 Sample Admin
```
Name: Admin User
Email: admin@karevo.com
Password: admin123
Role: Admin
```

---

## 11. Future Enhancements

Potential improvements for the EHR system:

1. **Document Upload** - Support for PDFs, images, medical reports
2. **Lab Integration** - Connect with external lab systems
3. **Prescription E-Sign** - Digital prescription signing
4. **Telehealth** - Video consultation integration
5. **Insurance** - HMO/Insurance verification
6. **Export** - PDF/Print health records
7. **Audit Logs** - Complete access tracking
8. **Data Encryption** - End-to-end encryption for sensitive data

---

## 12. API Reference Summary

### Base URL
```
Development: http://localhost:5000/api
```

### Headers
```
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>
```

### Endpoints Overview
```
GET    /ehr                      - Get user EHR
POST   /ehr/visit                - Add visit (provider)
PUT    /ehr/allergies            - Update allergies
PUT    /ehr/medications          - Update medications
PUT    /ehr/conditions           - Update conditions
GET    /ehr/passport/:id         - Public passport (no auth)
POST   /ehr/share                - Generate share link
POST   /ehr/verify/:userId       - Verify passport (admin)
GET    /ehr/patients/all         - All patients (admin)
```

---

*Document generated for Karevo Digital Healthcare Platform*
*Last Updated: 2024*


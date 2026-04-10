# Dashboard Integration Changes - TODO

## Task Summary
Integrate the following changes to the user dashboard:

## TODO List

### 1. Change all "patient" tagged names to real names
- [x] Update Dashboard.jsx - Replace hardcoded 'patient' with user.name
- [x] Update DashboardLayout.jsx - Replace role badge defaults with real names
- [x] Update AdminDashboard.jsx - Replace patient placeholder text with real names
- [x] Update Appointments.jsx - Ensure real names are displayed

### 2. Create Notification Bar at Top
- [x] Add NotificationBar component to DashboardLayout.jsx
- [x] Implement 3 notification types:
  - Health Record Share Request (hospital/organization requesting access)
  - Test Result Added (with doctor, hospital, location, timestamp)
  - Activity Reminder

### 3. Passport ID & QR Code Changes
- [x] Update server/models/User.js - Change passport ID to 10 digits + 2 alphabets
- [x] Update server/routes/auth.js - Update passport ID generation
- [x] Update src/pages/EHR.jsx - Display new format, add QR expiry notification

### 4. Menu Reordering - EHR Priority
- [x] Update DashboardLayout.jsx - Move Health Records to first in menu
- [x] Update Appointments.jsx - Change locations to valid Ogbomoso locations
- [x] Update mock data with Ogbomoso locations

### 5. Update All Locations to Valid Ogbomoso Locations
- [x] Update provider locations in Appointments.jsx
- [x] Update mock data in Dashboard.jsx
- [x] Update mock data in AdminDashboard.jsx

## Status: COMPLETED ✅


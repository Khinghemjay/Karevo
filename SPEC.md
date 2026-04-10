# Karevo - Digital Healthcare Platform

## Project Overview

**Project Name:** Karevo  
**Type:** Web-based Digital Healthcare Platform  
**Core Functionality:** A comprehensive digital healthcare platform combining drug verification, appointment booking, emergency SOS alerts, electronic health records (EHR), and AI-powered health assistant.  
**Target Users:** Patients, Healthcare Providers (Clinics/Hospitals), Pharmacies, HMOs/Insurers, Regulators  
**Geographic Focus:** Nigeria (starting with Ogbomoso/Ibadan, expanding to Lagos/Abuja)

---

## UI/UX Specification

### Layout Structure

**Global Layout:**
- Fixed navigation header (64px height)
- Main content area with sidebar for authenticated users
- Footer with links and compliance information

**Page Sections:**
1. **Landing Page** - Hero, Features, How It Works, Testimonials, CTA
2. **Dashboard** - Role-based (Patient/Provider/Admin)
3. **Patient Portal** - Profile, Records, Appointments, SOS
4. **Provider Portal** - EHR, Scheduling, Patient Management
5. **Pharmacy Portal** - Drug Verification, Inventory

**Responsive Breakpoints:**
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

### Visual Design

**Color Palette:**
- Primary: `#0D9488` (Teal - Trust, Health)
- Primary Dark: `#0F766E`
- Secondary: `#F59E0B` (Amber - Urgency, Attention)
- Accent: `#8B5CF6` (Purple - AI/Tech)
- Background: `#F8FAFC` (Light gray)
- Surface: `#FFFFFF` (White)
- Text Primary: `#1E293B`
- Text Secondary: `#64748B`
- Success: `#22C55E`
- Warning: `#EAB308`
- Error: `#EF4444`
- Emergency: `#DC2626` (Red for SOS)

**Typography:**
- Headings: "Plus Jakarta Sans", sans-serif (700 weight)
- Body: "Inter", sans-serif (400, 500, 600 weights)
- Monospace (for codes/IDs): "JetBrains Mono"
- H1: 48px / 56px line-height
- H2: 36px / 44px line-height
- H3: 24px / 32px line-height
- Body: 16px / 24px line-height
- Small: 14px / 20px line-height

**Spacing System:**
- Base unit: 4px
- XS: 4px, SM: 8px, MD: 16px, LG: 24px, XL: 32px, 2XL: 48px

**Visual Effects:**
- Card shadows: `0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)`
- Elevated shadows: `0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)`
- Border radius: 8px (cards), 6px (buttons), 4px (inputs)
- Transitions: 200ms ease-in-out

### Components

**Navigation:**
- Logo + Brand name
- Main nav links (Features, Pricing, About, Contact)
- Auth buttons (Sign In, Get Started)
- Mobile: Hamburger menu

**Buttons:**
- Primary: Teal background, white text
- Secondary: White background, teal border
- Emergency SOS: Red with pulse animation
- States: hover (darken 10%), active (darken 15%), disabled (50% opacity)

**Cards:**
- Feature cards with icon, title, description
- Patient/Provider cards with avatar, info
- Appointment cards with time, status badge

**Forms:**
- Input fields with floating labels
- Validation states (success/error)
- Custom select dropdowns
- Date/time pickers

**Modals:**
- Centered with backdrop blur
- Smooth scale-in animation

---

## Functionality Specification

### Core Features

#### 1. Drug Verification (DrugVerify.AI)
- AI-powered drug scanning using camera
- Manual drug name verification
- Cross-reference with NAFDAC database (simulated)
- Verification history for patients
- Report counterfeit functionality

#### 2. Appointment Booking
- Provider discovery with search/filter
- Available slots visualization
- Online booking with confirmation
- SMS/USSD booking support (UI ready)
- Appointment reminders
- Cancellation/rescheduling

#### 3. SOS Emergency
- One-tap emergency alert
- Geolocation capture
- Emergency contact notification
- Ambulance dispatch simulation
- Emergency services directory

#### 4. EHR Lite
- Patient registration with demographics
- Encounter notes (SOAP format)
- Problem list and allergies
- Vital signs tracking
- Prescriptions and lab orders
- Document uploads (referrals, imaging)
- Role-based access control
- Audit logging

#### 5. AI Health Assistant
- Symptom checker (triage)
- Health education
- Medication reminders
- Appointment reminders
- Health tips

### User Roles
- **Patient** - Book appointments, view records, SOS, verify drugs
- **Provider** - Manage EHR, appointments, patient records
- **Pharmacist** - Verify drugs, manage inventory
- **Admin** - Full system access, analytics, user management

### Data Models

**Patient:**
- ID, demographics, contact info, next-of-kin
- Allergies, conditions
- Insurance details

**Provider:**
- ID, name, specialty, location
- Operating hours, available slots

**Appointment:**
- ID, patient_id, provider_id
- Date/time, status, notes

**Encounter:**
- ID, patient_id, provider_id
- Date, chief complaint, SOAP notes
- Diagnoses, prescriptions, orders

---

## Acceptance Criteria

### Visual Checkpoints
- [ ] Landing page loads with hero, features, CTA
- [ ] Navigation is responsive on all breakpoints
- [ ] Color scheme matches specification
- [ ] Typography is consistent throughout
- [ ] All interactive elements have hover/active states
- [ ] Forms show proper validation feedback

### Functional Checkpoints
- [ ] User can navigate between all pages
- [ ] Patient can register and view dashboard
- [ ] Provider can access EHR interface
- [ ] Drug verification form works
- [ ] Appointment booking flow completes
- [ ] SOS button triggers alert modal
- [ ] AI assistant chat interface responds
- [ ] Role-based views show appropriate content

### Technical Checkpoints
- [ ] No console errors on page load
- [ ] All routes are accessible
- [ ] Forms validate input correctly
- [ ] Responsive design works on mobile/tablet/desktop
- [ ] Loading states display appropriately

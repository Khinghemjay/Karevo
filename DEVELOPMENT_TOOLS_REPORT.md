# Karevo - Development Tools & Technologies Report

## Overview

Karevo is a comprehensive digital healthcare platform built using a modern full-stack JavaScript technology stack. This report details all the tools, frameworks, libraries, and development technologies used to build the application.

---

## 1. Frontend Development Tools

### 1.1 Core Framework

| Tool | Version | Purpose |
|------|---------|---------|
| **React** | 18.2.0 | JavaScript UI library for building user interfaces |
| **React DOM** | 18.2.0 | React package for DOM rendering |
| **React Router DOM** | 6.20.0 | Client-side routing and navigation |

### 1.2 Build & Development Tools

| Tool | Version | Purpose |
|------|---------|---------|
| **Vite** | 5.0.0 | Next-generation frontend build tool |
| **@vitejs/plugin-react** | 4.2.0 | Official Vite React plugin for fast HMR |

### 1.3 Styling & UI

| Tool | Version | Purpose |
|------|---------|---------|
| **Tailwind CSS** | 3.3.5 | Utility-first CSS framework |
| **PostCSS** | 8.4.31 | CSS transformation tool |
| **Autoprefixer** | 10.4.16 | Vendor prefix CSS plugin |

### 1.4 Icons & Graphics

| Tool | Version | Purpose |
|------|---------|---------|
| **Lucide React** | 0.294.0 | Lightweight icon library |

### 1.5 HTTP & Networking

| Tool | Version | Purpose |
|------|---------|---------|
| **Axios** | 1.6.2 | HTTP client for API requests |

### 1.6 Authentication

| Tool | Version | Purpose |
|------|---------|---------|
| **@supabase/supabase-js** | 2.98.0 | Supabase JavaScript client |

### 1.7 Real-time Communication

| Tool | Version | Purpose |
|------|---------|---------|
| **socket.io-client** | 4.6.1 | Client-side WebSocket library |

### 1.8 Development Dependencies

| Tool | Version | Purpose |
|------|---------|---------|
| **@types/react** | 18.2.37 | TypeScript definitions for React |
| **@types/react-dom** | 18.2.15 | TypeScript definitions for React DOM |

---

## 2. Backend Development Tools

### 2.1 Runtime & Framework

| Tool | Version | Purpose |
|------|---------|---------|
| **Node.js** | Latest | JavaScript runtime environment |
| **Express** | Latest | Fast, minimalist web framework |

### 2.2 Database

| Tool | Version | Purpose |
|------|---------|---------|
| **MongoDB** | Latest | NoSQL document database |
| **Mongoose** | Latest | MongoDB ODM for object modeling |

### 2.3 Authentication & Security

| Tool | Version | Purpose |
|------|---------|---------|
| **jsonwebtoken (JWT)** | Latest | Token-based authentication |
| **bcryptjs** | Latest | Password hashing |
| **CORS** | Latest | Cross-origin resource sharing |

### 2.4 Environment & Configuration

| Tool | Version | Purpose |
|------|---------|---------|
| **dotenv** | Latest | Environment variable management |

### 2.5 Real-time Communication

| Tool | Version | Purpose |
|------|---------|---------|
| **Socket.io** | Latest | Real-time bidirectional communication |

---

## 3. Project Configuration Files

### 3.1 Root Configuration Files

| File | Purpose |
|------|---------|
| **package.json** | NPM package configuration |
| **vite.config.js** | Vite build configuration |
| **tailwind.config.js** | Tailwind CSS configuration |
| **postcss.config.js** | PostCSS configuration |
| **index.html** | Main HTML entry point |
| **SPEC.md** | Project specification document |

### 3.2 Server Configuration

| File | Purpose |
|------|---------|
| **server/package.json** | Server dependencies |
| **server/server.js** | Express server entry point |

---

## 4. Development Workflow Tools

### 4.1 Package Management

| Tool | Command | Purpose |
|------|---------|---------|
| **npm** | `npm install` | Install dependencies |
| **npm** | `npm run dev` | Start development server |
| **npm** | `npm run build` | Build for production |
| **npm** | `npm run preview` | Preview production build |

### 4.2 Development Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "start": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

---

## 5. File Structure & Organization

### 5.1 Source Directory Structure

```
src/
├── components/           # Reusable UI components
│   ├── AuthModal.jsx
│   ├── BookingModal.jsx
│   ├── DashboardLayout.jsx
│   ├── Navbar.jsx
│   ├── ProfileModal.jsx
│   ├── SOSModal.jsx
│   └── Toast.jsx
├── context/              # React Context providers
│   ├── AuthContext.jsx
│   └── ThemeContext.jsx
├── pages/                # Page components
│   ├── AdminDashboard.jsx
│   ├── Appointments.jsx
│   ├── Assistant.jsx
│   ├── Dashboard.jsx
│   ├── EHR.jsx
│   ├── Landing.jsx
│   └── Verify.jsx
├── services/             # API and utility services
│   ├── api.js
│   ├── socket.js
│   └── supabase.js
├── App.jsx               # Main app component
├── index.css             # Global styles
└── main.jsx              # App entry point
```

### 5.2 Server Directory Structure

```
server/
├── models/               # Mongoose data models
│   ├── Appointment.js
│   ├── Drug.js
│   ├── EHR.js
│   └── User.js
├── routes/               # Express route handlers
│   ├── appointments.js
│   ├── auth.js
│   ├── drugs.js
│   ├── ehr.js
│   └── users.js
└── server.js            # Server entry point
```

---

## 6. Key Dependencies Tree

### 6.1 Frontend Dependencies

```
karevo/
├── react@18.2.0
│   └── react-dom@18.2.0
├── react-router-dom@6.20.0
│   └── react@18.2.0
├── vite@5.0.0
│   ├── @vitejs/plugin-react@4.2.0
│   │   └── react@18.2.0
│   └── vite@5.0.0
├── tailwindcss@3.3.5
│   ├── postcss@8.4.31
│   │   └── autoprefixer@10.4.16
│   └── tailwindcss@3.3.5
├── axios@1.6.2
│   └── form-data (transitive)
├── @supabase/supabase-js@2.98.0
│   └── @supabase/supabase-js (auth, realtime)
├── socket.io-client@4.6.1
│   └── socket.io-client (websocket)
└── lucide-react@0.294.0
```

### 6.2 Backend Dependencies

```
server/
├── express@latest
│   └── body-parser (built-in)
├── mongoose@latest
│   └── mongodb (driver)
├── socket.io@latest
│   ├── socket.io (server)
│   └── engine.io
├── jsonwebtoken@latest
├── bcryptjs@latest
├── cors@latest
└── dotenv@latest
```

---

## 7. API Architecture

### 7.1 REST API Endpoints

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/api/auth` | POST | Authentication routes |
| `/api/appointments` | GET, POST, PUT, DELETE | Appointment management |
| `/api/drugs` | GET, POST | Drug verification |
| `/api/ehr` | GET, POST, PUT | Health records |
| `/api/users` | GET, POST, PUT | User management |
| `/api/health` | GET | Health check |

### 7.2 Real-time Events (Socket.io)

| Event | Direction | Description |
|-------|-----------|-------------|
| `join` | Client → Server | Join role-based room |
| `appointment:new` | Server → Client | New appointment notification |
| `appointment:updated` | Server → Client | Appointment status change |
| `drug:verification` | Server → Client | Drug verification alert |
| `notification:new` | Server → Client | General notification |

---

## 8. Data Storage

### 8.1 Database: MongoDB

- **Connection URI**: `mongodb://localhost:27017/karevo`
- **Collections**: users, appointments, drugs, ehrs
- **ODM**: Mongoose with schema validation

### 8.2 Local Storage (Mock)

| Key | Purpose |
|-----|---------|
| `karevo_users` | Mock user data |
| `karevo_ehr` | Mock EHR records |
| `karevo_appointments` | Mock appointments |
| `supabase_user` | Current user session |
| `supabase_token` | Auth token |

---

## 9. Design System

### 9.1 Color Palette

| Color | Hex Code | Usage |
|-------|----------|-------|
| Primary (Teal) | `#0D9488` | Main brand color |
| Primary Dark | `#0F766E` | Hover states |
| Secondary (Amber) | `#F59E0B` | Warnings, urgency |
| Accent (Purple) | `#8B5CF6` | AI features, highlights |
| Emergency | `#DC2626` | SOS, alerts |
| Success | `#22C55E` | Confirmations |
| Error | `#EF4444` | Error states |
| Background | `#F8FAFC` | Page background |
| Surface | `#FFFFFF` | Cards, modals |

### 9.2 Typography

| Element | Font | Weight | Size |
|---------|------|--------|------|
| Headings | Plus Jakarta Sans | 700 | 24-48px |
| Body | Inter | 400-600 | 14-16px |
| Code/IDs | JetBrains Mono | 400 | 14px |

### 9.3 Spacing System

| Token | Value |
|-------|-------|
| xs | 4px |
| sm | 8px |
| md | 16px |
| lg | 24px |
| xl | 32px |
| 2xl | 48px |

---

## 10. Environment Configuration

### 10.1 Frontend Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `VITE_API_URL` | http://localhost:5000 | Backend API URL |

### 10.2 Backend Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | 5000 | Server port |
| `MONGODB_URI` | mongodb://localhost:27017/karevo | Database URL |
| `JWT_SECRET` | karevo-secret-key-2024 | JWT signing secret |
| `NODE_ENV` | development | Environment mode |

---

## 11. Running the Application

### 11.1 Prerequisites

```
- Node.js (v14 or higher)
- npm (v6 or higher)
- MongoDB (local or Atlas)
```

### 11.2 Installation Steps

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install

# Start backend server
cd server
npm start  # or: node server.js

# Start frontend (new terminal)
npm run dev
```

### 11.3 Access Points

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| Socket.io | ws://localhost:5000 |

---

## 12. Development Tools Summary

### 12.1 Frontend Stack

| Category | Technology |
|----------|------------|
| Framework | React 18 |
| Routing | React Router DOM 6 |
| Build Tool | Vite 5 |
| Styling | Tailwind CSS 3.3 |
| Icons | Lucide React |
| HTTP Client | Axios |
| Auth Client | Supabase JS |
| WebSocket | Socket.io Client |
| Type Checking | TypeScript (dev) |

### 12.2 Backend Stack

| Category | Technology |
|----------|------------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Auth | JWT + bcryptjs |
| WebSocket | Socket.io |
| CORS | CORS middleware |
| Config | dotenv |

### 12.3 Additional Tools

| Tool | Purpose |
|------|---------|
| Git | Version control |
| VS Code | Code editor |
| Chrome DevTools | Browser debugging |
| Postman | API testing |
| MongoDB Compass | Database GUI |

---

## 13. Testing Accounts

| Role | Email | Password |
|------|-------|----------|
| Patient | patient@karevo.com | patient123 |
| Doctor | doctor@karevo.com | doctor123 |
| Admin | admin@karevo.com | admin123 |

---

*Report generated for Karevo Digital Healthcare Platform*
*Last Updated: 2024*


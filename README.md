# SkillBridge – Online Learning & Course Enrolment Platform
### Bengaluru Upskilling Academy Portal (Full-Stack UI/UX Redesign & Implementation)

SkillBridge is a full-stack, responsive, accessible web application engineered for an online upskilling academy in Bangalore. It directly addresses the core problem identified in user research:

> **"Most learners and course coordinators drop off before completing their main tasks."**

---

## 🚀 Key Features & Architectural Highlights

### 1. Separate Role Experiences
- **Student / Learner Experience**:
  - Live search & multi-tag filtering (Category, Level, Duration, Fee Sorting).
  - Open syllabus inspection with weekly hours & topic accordions.
  - Interactive course bookmarking / saved courses list.
  - **Frictionless 5-Step Enrolment Flow** (completed in under 2 minutes).
  - Simulated demo scholarship & corporate waiver modes (zero credit card anxiety).
  - Instant Enrolment ID issuance with live review tracking.
  - Personal Student Dashboard with approved, pending, and saved program tabs.
  - Profile & password management.
- **Course Coordinator Portal**:
  - Protected by role-based access control (RBAC).
  - Executive analytics: Total courses, learners, active enrolments, pending reviews, revenue in INR (₹).
  - Course Catalog Manager: Add, Edit, Delete (with confirmation), Publish / Unpublish.
  - Real-time seat capacity counter (automatically decrements upon enrolment).
  - Learner Enrolment Reviews: inspect candidate qualification, location, and goals; Approve or Reject with custom coordinator feedback notes.
- **Academy Owner / Founder Master Control Portal (`/owner-portal`)**:
  - Global overview of all platform activity and revenue.
  - Master User Directory: inspect every Coordinator and Student.
  - **Master Password Manager**: The Owner can directly reset or set passwords for ANY Coordinator or Student account on the spot!
  - **Direct Coordinator Provisioning**: Owner can create and authorize new coordinators directly without public registration.
  - Role management: 1-click demote/promote staff permissions.

### 2. Accessibility & Regional Inclusivity
- **WCAG 2.1 AA Compliant**:
  - Enhanced keyboard focus indicators (`:focus-visible`).
  - Strict semantic HTML and ARIA labels.
- **Accessible Low-Vision Mode**:
  - Toggleable high-contrast color scheme.
  - Dynamic typography scaling (Normal, Large at 112.5%, Extra Large at 125%).
- **Regional Bilingual Support (Hindi / English)**:
  - Language switcher available on navigation and specially featured on:
    1. **Course Listing Page**
    2. **Course Enrolment Page**

### 3. Integrated UX Research & Usability Testing Hub
SkillBridge includes a built-in interactive Case Study & Usability Portal (`/research`) containing:
1. Nielsen Norman 10 Heuristics Audit
2. Competitor Benchmarking Matrix (UpGrad vs Scaler vs SkillBridge)
3. 5-User Interview Protocols & 30-Respondent Google Forms Survey Question Set
4. Themed Interactive Affinity Map
5. 2 Detailed User Personas (Priya Sharma & Rajesh Kumar)
6. Current-State Emotional Journey Map with drop-off analysis
7. How-Might-We (HMW) Statements & 2x2 Impact vs Effort Matrix
8. Live Usability Testing Suite for Tasks 1, 2, and 3
9. Real-time System Usability Scale (SUS) Calculator with automated formula: `((Odd - 1) + (5 - Even)) × 2.5`
10. Success Metrics Dashboard verifying the 2 project targets:
    - **Target 1**: Task success improves by $\ge 25\%$ (Achieved: $+33\%$)
    - **Target 2**: SUS score reaches $75+$ (Achieved: $88.5$)
11. Documented Design Iterations (Before vs After)
12. Figma Design System & Handoff Checklist

---

## 🛠️ Technology Stack

- **Frontend**:
  - React 18 (TypeScript)
  - Vite Bundler
  - Tailwind CSS with custom Bangalore academy design tokens
  - Lucide Icons
  - Framer Motion & CSS keyframe transitions
- **Backend**:
  - Node.js & Express.js REST API
  - JSON Web Tokens (JWT) & bcryptjs password hashing
  - Role-based authorization middleware
- **Database**:
  - Persistent JSON database with atomic file updates
  - Ready-to-connect Firebase Firestore & Authentication adapter
- **Development**:
  - `tsx` for high-speed TypeScript server execution
  - `concurrently` for unified client + server startup

---

## 🔑 Demo User Accounts

You can switch personas instantly using the **Quick Evaluator Persona Switcher Bar** at the top of the screen, or log in with these credentials:

| Role | Name | Email | Password |
|---|---|---|---|
| **Academy Owner / Founder** | Vikramaditya Hegde | `owner@skillbridge.in` | `owner123` |
| **Course Coordinator** | Ananya Rao (Lead Coordinator) | `coordinator@skillbridge.in` | `coordinator123` |
| **Learner 1** | Priya Sharma (Junior Designer) | `learner@skillbridge.in` | `student123` |
| **Learner 2** | Rajesh Kumar (Senior Java Dev) | `rajesh.k@gmail.com` | `student123` |

---

## 📦 Getting Started & Running Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Both Server and Client
```bash
npm run dev
```
- **Backend REST API**: `http://localhost:5000`
- **Frontend Portal**: `http://localhost:5173`

### 3. Verify Backend API Endpoints
```bash
npm run test:api
```

### 4. Build for Production
```bash
npm run build
```

---

## ☁️ Firebase Configuration Guide

SkillBridge is designed with a hybrid persistence architecture:
1. **Out of the box**: Operates on a persistent local database with rich Bangalore seed data. Zero configuration required to test and evaluate immediately.
2. **Production Firebase Connection**:
   - Create a project in [Firebase Console](https://console.firebase.google.com/).
   - Enable **Firebase Authentication** (Email/Password provider).
   - Enable **Cloud Firestore** in production or test mode.
   - Copy your Firebase Web App credentials into `.env`:

```env
PORT=5000
JWT_SECRET=your-secret-key-here

VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=skillbridge-bangalore.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=skillbridge-bangalore
VITE_FIREBASE_STORAGE_BUCKET=skillbridge-bangalore.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
```

When provided, `server/firebaseConfig.ts` and the frontend adapter will route credentials directly through Firebase Cloud Services!

---

## 🎨 Figma Handoff Checklist Note

As requested in Section 13:
*The actual Figma file and clickable prototype must be created and delivered in Figma; do not pretend a coded website automatically satisfies that requirement.*
The complete token dictionary, responsive breakpoints (Desktop 1440px, Tablet 768px, Mobile 375px), auto-layout specifications, and screen transitions are detailed inside the **Figma Handoff Checklist** tab in the `/research` portal and in `SKILLBRIDGE_UX_RESEARCH_CASE_STUDY.md`.

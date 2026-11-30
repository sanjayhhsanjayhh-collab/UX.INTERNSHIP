# SkillBridge EdTech Platform — Client Handover & Administration Manual
**Enterprise Full-Stack Learning Management & Course Enrolment SaaS**

---

## 1. Executive Summary & Architecture Overview

SkillBridge is an enterprise-grade, dual-portal Course Enrolment & Learning Management System (LMS) architected specifically for professional upskilling academies, bootcamps, and executive education institutes.

### System Architecture
The application runs on a high-throughput, modern decoupled stack with complete role isolation:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CENTRAL REST API & DATABASE                     │
│               Node.js + Express + TypeScript + JWT + Bcrypt            │
│                 Atomic JSON Storage (server/data/database.json)         │
│                              Port: 5000                                │
└──────────────────┬─────────────────────────────────┬───────────────────┘
                   │                                 │
                   ▼                                 ▼
   ┌──────────────────────────────┐   ┌──────────────────────────────┐
   │     PORTAL 1: STUDENT WEB    │   │   PORTAL 2: MANAGEMENT WEB   │
   │      Vite + React + Tailwind │   │    Vite + React + Tailwind   │
   │           Port: 5173         │   │           Port: 5174         │
   │  - Course Discovery & Search │   │  - Owner Executive Console   │
   │  - 5-Step Frictionless Apply │   │  - Master Password Reset     │
   │  - Enrolment Tracking        │   │  - Coordinator Provisioning  │
   │  - Official Admission Letter │   │  - Course Curriculum Editor  │
   │  - High-Contrast & Hindi i18n│   │  - Applicant Review Workflow │
   │  (No Admin/Coord Logins)     │   │  (No Student Logins)         │
   └──────────────────────────────┘   └──────────────────────────────┘
```

---

## 2. Dynamic Credentials & Account Initialization (Self-Configured)

> **Important:** This platform contains **no permanent hardcoded credentials**. You and your client have 100% autonomy to initialize and manage all administrator, faculty, and student credentials.

### 👑 Step 1: Setting Up Your Owner Account
1. Open **[http://localhost:5174/register](http://localhost:5174/register)** (or click *"Set Up Owner Credentials"* on the login page).
2. Enter your:
   - **Academy / Institute Name** (e.g. *"Apex Tech Academy"*)
   - **Founder / Owner Full Name**
   - **Owner Email Address**
   - **Secure Password**
   - **Custom Coordinator Invitation Passcode** (e.g. *"MY-ACADEMY-2026"*)
   - Optional: Check *"Clean Slate Production Mode"* to wipe sample test data and launch completely fresh.
3. Click **"Initialize & Save Owner Credentials"** — you are now logged in as the Sole Platform Owner with your own personal credentials.

### 🎓 Step 2: Faculty Coordinators Set Their Own Credentials
1. Faculty coordinators visit **[http://localhost:5174/register](http://localhost:5174/register)** and select the **"Faculty Coordinator"** tab.
2. They enter their own Name, Email, Password, and the **Coordinator Passcode** you set in Step 1.
3. No pre-set passwords required.

### 👤 Step 3: Learners & Students Set Their Own Credentials
1. Students visit the public portal at **[http://localhost:5173/register](http://localhost:5173/register)**.
2. They sign up with their own legal name, email, mobile phone, and secure password.

### ⚙️ Changing Credentials & Production Reset
* Log in as the Owner on **http://localhost:5174/**.
* Click the **"⚙️ Academy & Owner Credentials"** tab.
* You can update your academy name, coordinator passcode, owner email, name, or password anytime.
* You can also click **"Clear Sample Enrolments (Clean Slate)"** when handing off to your client for a pristine launch.

---

## 3. High-Value Client Features (Why This Sells For Top Dollar)

1. **Strict Role Isolation**: Students cannot see or access staff login screens; staff cannot mistakenly register as students on the management portal.
2. **Master Security & Governance**: The Academy Owner is unique and immutable. If a student or instructor forgets their password, the Owner can immediately reset it in 2 clicks.
3. **Official Admission Letter & Receipt**: Approved students can view and print an official, formatted Letter of Admission with QR verification codes and institutional stamps.
4. **Frictionless 5-Step Application**: Designed to eliminate the 58% industry drop-off rate with live seat counters, syllabus previews, prerequisite confirmations, and sponsorship modes.
5. **Universal Accessibility & Multilingual**: Supports English and Hindi natively, plus WCAG AAA High Contrast / Low Vision mode and text scaling (100% - 125%).
6. **Zero-Database Vendor Lock-in**: Uses atomic, persistent file storage by default with instant JSON export/import. Ready to link to MongoDB or PostgreSQL whenever scaled.

---

## 4. How to Run the Platform

### Option A: Local Development / Demonstration
From the project root folder:
```bash
# 1. Install dependencies (first time only)
npm install

# 2. Start all services concurrently (API, Student Portal, Management Portal)
npm run dev
```

All 3 services will start simultaneously:
* **Student Portal:** `http://localhost:5173/`
* **Management Portal:** `http://localhost:5174/`
* **REST API Server:** `http://localhost:5000/`

### Option B: Production Build
```bash
npm run build
npm start
```

---

## 5. How to Rebrand for Your Client

If your client wants to change the academy name, colors, or contact details, here is where to edit:

1. **Academy Name & Brand Identity:**
   - Open `src/components/common/Navbar.tsx` and change `SkillBridge` to your client's academy name.
   - Open `index.html` to update the page title and favicon.
2. **Brand Colors:**
   - Open `tailwind.config.js` and edit the `brand` palette (currently modern Indigo/Purple `#4f46e5`).
3. **Campus Address & Contact:**
   - Open `src/pages/AboutPage.tsx`, `src/pages/ContactPage.tsx`, and `src/components/common/Footer.tsx` to set client phone numbers, addresses, and email IDs.
4. **Courses & Pricing:**
   - Simply log in to `http://localhost:5174/` as the Owner or Coordinator and add/edit courses directly via the UI — no code editing required!

---

## 6. How to Connect Live Payment Gateways

The platform currently includes simulated payment methods (Merit Scholarships, Instant UPI, and Corporate Card). To connect a live payment gateway for your client:

### Connecting Razorpay (India) or Stripe (Global):
1. **Frontend:** In `src/pages/EnrolmentPage.tsx`, inside `handleSubmit`, load the Razorpay checkout script:
   ```javascript
   const options = {
     key: "YOUR_RAZORPAY_KEY_ID",
     amount: course.feeINR * 100,
     currency: "INR",
     name: "SkillBridge Academy",
     description: course.title,
     handler: async function (response) {
       // Submit verified payment ID to server
       await api.submitEnrolment({ ...formData, paymentId: response.razorpay_payment_id });
     }
   };
   const rzp = new window.Razorpay(options);
   rzp.open();
   ```
2. **Backend:** In `server/index.ts`, add the Razorpay verification webhook to verify signatures using `crypto.createHmac`.

---

## 7. Production Cloud Deployment Guide

### Deploying the REST API (Render / Railway / DigitalOcean)
1. Push the code to a GitHub repository.
2. On [Render.com](https://render.com) or [Railway.app](https://railway.app), create a new **Web Service**.
3. Set Build Command: `npm install && npm run build`
4. Set Start Command: `npm run start`
5. Add Environment Variables:
   - `PORT`: `5000`
   - `JWT_SECRET`: *(Generate a secure random string)*
   - `ADMIN_SECRET_KEY`: *(Choose a custom secret key for coordinator invitations)*

### Deploying the Frontends (Vercel / Netlify)
1. In Vercel, import the repository twice:
   - **Deployment 1 (Student Website):**
     - Build Command: `npm run build`
     - Environment Variable: `VITE_PORTAL_MODE=student`, `VITE_API_URL=https://your-api.onrender.com/api`
   - **Deployment 2 (Management Portal):**
     - Build Command: `npm run build`
     - Environment Variable: `VITE_PORTAL_MODE=admin`, `VITE_API_URL=https://your-api.onrender.com/api`
2. Assign custom domains (e.g., `learn.clientacademy.com` and `admin.clientacademy.com`).

---

## 8. Backup & Data Security Procedures

1. **Instant Backup**: As Owner, navigate to the Owner Console (`http://localhost:5174/owner-portal`) and click **"Export JSON Backup"** to save a complete timestamped archive of all users, courses, and enrolments.
2. **Physical Data File**: The database file is located at `server/data/database.json`. Daily automated server backups can be scheduled using standard cron jobs or cloud storage snapshots.
3. **Password Security**: All passwords are encrypted with industry-standard **bcrypt** (10 salt rounds). Plaintext passwords are never stored in the database.

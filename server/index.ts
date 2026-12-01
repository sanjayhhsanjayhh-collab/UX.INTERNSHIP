import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from './db';
import { Course, Enrolment, UsabilityTestSession, User, UserRole } from './types';
import { getFirebaseConfig, isFirebaseConfigured } from './firebaseConfig';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'skillbridge-bangalore-secret-key-2026';
const OWNER_SECRET_KEY = process.env.ADMIN_SECRET_KEY || 'BLR-OWNER-2026';

app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Helper for JWT generation
const generateToken = (user: User): string => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, fullName: user.fullName },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Authentication Middleware
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
    fullName: string;
  };
}

const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Authentication required. Please log in.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decodedUser) => {
    if (err || !decodedUser) {
      return res.status(403).json({ message: 'Invalid or expired session. Please log in again.' });
    }
    req.user = decodedUser as AuthenticatedRequest['user'];
    next();
  });
};

const optionalAuthenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token) {
    try {
      const decodedUser = jwt.verify(token, JWT_SECRET) as AuthenticatedRequest['user'];
      req.user = decodedUser;
    } catch {
      // ignore
    }
  }
  next();
};

const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || (!allowedRoles.includes(req.user.role) && req.user.role !== 'owner')) {
      return res.status(403).json({
        message: `Forbidden: Access restricted to ${allowedRoles.join('/')} role only.`,
      });
    }
    next();
  };
};

const sanitizeUser = (user: User) => {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

// ==================== AUTH ROUTES ====================

// System Setup Status
app.get('/api/system/setup-status', (req: Request, res: Response) => {
  const owner = db.findOwner();
  const settings = db.getSettings();
  res.json({
    isOwnerConfigured: !!owner,
    ownerEmail: owner ? owner.email : null,
    ownerName: owner ? owner.fullName : null,
    academyName: settings.academyName,
    coordinatorPasscode: settings.coordinatorSecretKey,
  });
});

// Setup / Customize Academy Owner Credentials (Self-Configured by Client)
app.post('/api/auth/setup-owner', (req: Request, res: Response) => {
  const { fullName, email, password, phone, organization, coordinatorSecretKey, wipeDemoData } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({ message: 'Full name, email, and password are required.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(password, salt);

  const ownerUser = db.setupOwner({
    fullName,
    email,
    passwordHash,
    phone,
    organization,
    coordinatorSecretKey,
  });

  if (wipeDemoData) {
    db.cleanSlate(true);
  }

  const token = generateToken(ownerUser);
  res.status(200).json({
    message: 'Academy Owner credentials successfully configured!',
    user: sanitizeUser(ownerUser),
    token,
    settings: db.getSettings(),
  });
});

// Register
app.post('/api/auth/register', (req: Request, res: Response) => {
  const { fullName, email, phone, password, role, ownerSecretKey, organization, coordinatorSecretKey } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({ message: 'Full name, email, and password are required.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }

  // If registering as Owner:
  if (role === 'owner') {
    const existingOwner = db.findOwner();
    if (existingOwner) {
      return res.status(403).json({
        message: `An Academy Owner (${existingOwner.fullName}) is already configured. To update owner credentials, please log in or use the Owner Setup wizard.`,
      });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);
    const ownerUser = db.setupOwner({
      fullName,
      email,
      passwordHash,
      phone,
      organization,
      coordinatorSecretKey,
    });
    const token = generateToken(ownerUser);
    return res.status(201).json({
      message: 'Owner registration successful! Welcome to your Academy Console.',
      user: sanitizeUser(ownerUser),
      token,
    });
  }

  // Security Check: If requesting Coordinator role, verify against the Owner's configured secret key
  if (role === 'coordinator') {
    const currentPasscode = db.getSettings().coordinatorSecretKey;
    if (!ownerSecretKey || ownerSecretKey.trim() !== currentPasscode) {
      return res.status(403).json({
        message: 'Owner Authorization Required: Creating a Coordinator account requires the valid Owner Secret Passcode set by your Academy Administrator.',
      });
    }
  }

  const existing = db.findUserByEmail(email);
  if (existing) {
    return res.status(409).json({ message: 'An account with this email address already exists.' });
  }

  const assignedRole: UserRole = role === 'coordinator' ? 'coordinator' : 'student';
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(password, salt);

  const newUser: User = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone ? phone.trim() : '',
    passwordHash,
    role: assignedRole,
    createdAt: new Date().toISOString(),
    city: 'Bengaluru',
  };

  db.addUser(newUser);
  const token = generateToken(newUser);

  res.status(201).json({
    message: 'Registration successful! Welcome to SkillBridge.',
    user: sanitizeUser(newUser),
    token,
  });
});

// Login
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password, requiredRole } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide both email and password.' });
  }

  const user = db.findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials. User not found.' });
  }

  const isValidPassword = bcrypt.compareSync(password, user.passwordHash);
  if (!isValidPassword) {
    return res.status(401).json({ message: 'Invalid credentials. Incorrect password.' });
  }

  // If logging in through coordinator login screen specifically
  if (requiredRole && requiredRole === 'coordinator' && user.role !== 'coordinator') {
    return res.status(403).json({
      message: 'Access denied: This portal is for Course Coordinators only. Students must log in via the Learner Portal.',
    });
  }

  const token = generateToken(user);

  res.json({
    message: 'Welcome back!',
    user: sanitizeUser(user),
    token,
  });
});

// Switch to demo accounts easily - 1 Owner, Multiple Coordinators, Multiple Students
app.post('/api/auth/demo-login', (req: Request, res: Response) => {
  const { role, email } = req.body;
  let targetEmail = email;

  if (!targetEmail) {
    if (role === 'owner') {
      targetEmail = 'owner@skillbridge.in'; // Sole Owner: Vikramaditya
    } else if (role === 'coordinator' || role === 'coord1') {
      targetEmail = 'coordinator@skillbridge.in'; // Lead Coord: Ananya Rao (Web)
    } else if (role === 'coord2' || role === 'rohan') {
      targetEmail = 'rohan.coord@skillbridge.in'; // Program Coord: Dr. Rohan Sen (Data/AI)
    } else if (role === 'coord3' || role === 'meera') {
      targetEmail = 'meera.coord@skillbridge.in'; // Program Coord: Meera Nair (Cloud)
    } else if (role === 'coord4' || role === 'arjun') {
      targetEmail = 'arjun.coord@skillbridge.in'; // Program Coord: Arjun Deshmukh (Design)
    } else if (role === 'student2' || role === 'rajesh') {
      targetEmail = 'rajesh.k@gmail.com'; // Student: Rajesh
    } else if (role === 'student3' || role === 'sneha') {
      targetEmail = 'sneha.p@gmail.com'; // Student: Sneha
    } else if (role === 'student4' || role === 'arun') {
      targetEmail = 'arun.v@yahoo.com'; // Student: Arun
    } else {
      targetEmail = 'learner@skillbridge.in'; // Student: Priya
    }
  }

  const user = db.findUserByEmail(targetEmail);
  if (!user) {
    return res.status(404).json({ message: `Demo account (${targetEmail}) not found.` });
  }

  const token = generateToken(user);
  res.json({
    message: `Switched to ${user.role.toUpperCase()} account (${user.fullName})`,
    user: sanitizeUser(user),
    token,
  });
});

// Get current user profile
app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const user = db.findUserById(req.user!.id);
  if (!user) {
    return res.status(404).json({ message: 'User profile not found.' });
  }
  res.json({ user: sanitizeUser(user) });
});

// Update profile
app.put('/api/auth/profile', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { fullName, phone, bio, organization, city } = req.body;

  const updated = db.updateUser(req.user!.id, {
    ...(fullName ? { fullName: fullName.trim() } : {}),
    ...(phone !== undefined ? { phone: phone.trim() } : {}),
    ...(bio !== undefined ? { bio: bio.trim() } : {}),
    ...(organization !== undefined ? { organization: organization.trim() } : {}),
    ...(city !== undefined ? { city: city.trim() } : {}),
  });

  if (!updated) {
    return res.status(404).json({ message: 'User not found.' });
  }

  res.json({
    message: 'Profile updated successfully!',
    user: sanitizeUser(updated),
  });
});

// Change Password
app.post('/api/auth/change-password', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Both current and new password are required.' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters.' });
  }

  const user = db.findUserById(req.user!.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  const isValid = bcrypt.compareSync(currentPassword, user.passwordHash);
  if (!isValid) {
    return res.status(400).json({ message: 'Current password does not match.' });
  }

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(newPassword, salt);
  db.updateUser(user.id, { passwordHash });

  res.json({ message: 'Password changed successfully.' });
});

// ==================== COURSE ROUTES ====================

// Get all courses (with query filters and sorting)
app.get('/api/courses', optionalAuthenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const isCoordinator = req.user?.role === 'coordinator';
  // If not coordinator, only return published courses
  const allCourses = db.getCourses(!isCoordinator);

  const { search, category, level, duration, minPrice, maxPrice, sort } = req.query;

  let filtered = [...allCourses];

  // Search filter
  if (search && typeof search === 'string' && search.trim() !== '') {
    const term = search.trim().toLowerCase();
    filtered = filtered.filter(c =>
      c.title.toLowerCase().includes(term) ||
      c.shortDescription.toLowerCase().includes(term) ||
      c.description.toLowerCase().includes(term) ||
      c.category.toLowerCase().includes(term) ||
      c.skillsGained.some(s => s.toLowerCase().includes(term)) ||
      c.instructorName.toLowerCase().includes(term)
    );
  }

  // Category filter
  if (category && typeof category === 'string' && category !== 'All') {
    filtered = filtered.filter(c => c.category.toLowerCase() === category.toLowerCase());
  }

  // Level filter
  if (level && typeof level === 'string' && level !== 'All') {
    filtered = filtered.filter(c => c.level.toLowerCase() === level.toLowerCase());
  }

  // Duration filter (e.g., 'short' <= 10 weeks, 'medium' 11-14 weeks, 'long' >= 15 weeks)
  if (duration && typeof duration === 'string' && duration !== 'All') {
    if (duration === 'under_12') {
      filtered = filtered.filter(c => c.durationWeeks < 12);
    } else if (duration === '12_to_16') {
      filtered = filtered.filter(c => c.durationWeeks >= 12 && c.durationWeeks <= 16);
    } else if (duration === 'over_16') {
      filtered = filtered.filter(c => c.durationWeeks > 16);
    }
  }

  // Price range filter
  if (minPrice && !isNaN(Number(minPrice))) {
    filtered = filtered.filter(c => c.feeINR >= Number(minPrice));
  }
  if (maxPrice && !isNaN(Number(maxPrice))) {
    filtered = filtered.filter(c => c.feeINR <= Number(maxPrice));
  }

  // Sorting
  if (sort && typeof sort === 'string') {
    if (sort === 'price_asc') {
      filtered.sort((a, b) => a.feeINR - b.feeINR);
    } else if (sort === 'price_desc') {
      filtered.sort((a, b) => b.feeINR - a.feeINR);
    } else if (sort === 'duration_asc') {
      filtered.sort((a, b) => a.durationWeeks - b.durationWeeks);
    } else if (sort === 'duration_desc') {
      filtered.sort((a, b) => b.durationWeeks - a.durationWeeks);
    } else if (sort === 'newest') {
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  }

  // Also include saved status if user is a student
  let savedCourseIds: string[] = [];
  if (req.user && req.user.role === 'student') {
    savedCourseIds = db.getSavedCourseIds(req.user.id);
  }

  res.json({
    courses: filtered,
    total: filtered.length,
    savedCourseIds,
  });
});

// Get single course details
app.get('/api/courses/:id', optionalAuthenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const course = db.findCourseById(req.params.id);
  if (!course) {
    return res.status(404).json({ message: 'Course not found.' });
  }

  let isSaved = false;
  let isEnrolled = false;
  let userEnrolment: Enrolment | null = null;

  if (req.user && req.user.role === 'student') {
    const savedIds = db.getSavedCourseIds(req.user.id);
    isSaved = savedIds.includes(course.id);
    const enrolments = db.getEnrolments(req.user.id);
    const found = enrolments.find(e => e.courseId === course.id && e.status !== 'cancelled');
    if (found) {
      isEnrolled = true;
      userEnrolment = found;
    }
  }

  // Related courses in same category
  const relatedCourses = db
    .getCourses(true)
    .filter(c => c.category === course.category && c.id !== course.id)
    .slice(0, 3);

  res.json({
    course,
    isSaved,
    isEnrolled,
    userEnrolment,
    relatedCourses,
  });
});

// Coordinator: Add new course
app.post('/api/courses', authenticateToken, requireRole('coordinator'), (req: AuthenticatedRequest, res: Response) => {
  const {
    title,
    shortDescription,
    description,
    category,
    level,
    durationWeeks,
    durationHoursTotal,
    feeINR,
    image,
    learningObjectives,
    skillsGained,
    syllabus,
    totalSeats,
    isPublished,
    instructorName,
    instructorRole,
    instructorBio,
    batchStartDate,
  } = req.body;

  if (!title || !shortDescription || !description || !category || !level || feeINR === undefined) {
    return res.status(400).json({ message: 'Please provide all mandatory course fields.' });
  }

  const newCourse: Course = {
    id: `crs_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    title: title.trim(),
    shortDescription: shortDescription.trim(),
    description: description.trim(),
    category: category.trim(),
    level: level as Course['level'],
    durationWeeks: Number(durationWeeks) || 12,
    durationHoursTotal: Number(durationHoursTotal) || 96,
    feeINR: Number(feeINR),
    image: image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
    learningObjectives: Array.isArray(learningObjectives) ? learningObjectives : ['Master production patterns', 'Build hands-on capstone projects'],
    skillsGained: Array.isArray(skillsGained) ? skillsGained : ['Technical Mastery', 'Industry Practices'],
    syllabus: Array.isArray(syllabus) && syllabus.length > 0 ? syllabus : [
      { week: 1, title: 'Course Fundamentals & Setup', topics: ['Architecture overview', 'Tooling & Environment'], durationHours: 8 },
      { week: 2, title: 'Core Concepts & Hands-on Lab', topics: ['Pattern implementation', 'Testing & Verification'], durationHours: 8 }
    ],
    availableSeats: Number(totalSeats) || 25,
    totalSeats: Number(totalSeats) || 25,
    isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
    instructorName: instructorName?.trim() || 'Senior Faculty, SkillBridge Bengaluru',
    instructorRole: instructorRole?.trim() || 'Subject Matter Expert',
    instructorBio: instructorBio?.trim() || 'Industry veteran with extensive real-world enterprise engineering experience.',
    batchStartDate: batchStartDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.addCourse(newCourse);
  res.status(201).json({ message: 'Course created successfully!', course: newCourse });
});

// Coordinator: Edit course
app.put('/api/courses/:id', authenticateToken, requireRole('coordinator'), (req: AuthenticatedRequest, res: Response) => {
  const updated = db.updateCourse(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ message: 'Course not found to update.' });
  }
  res.json({ message: 'Course updated successfully!', course: updated });
});

// Coordinator: Toggle publish
app.patch('/api/courses/:id/publish', authenticateToken, requireRole('coordinator'), (req: AuthenticatedRequest, res: Response) => {
  const course = db.findCourseById(req.params.id);
  if (!course) {
    return res.status(404).json({ message: 'Course not found.' });
  }
  const updated = db.updateCourse(course.id, { isPublished: !course.isPublished });
  res.json({
    message: `Course ${updated?.isPublished ? 'published' : 'unpublished'} successfully!`,
    course: updated,
  });
});

// Coordinator: Delete course
app.delete('/api/courses/:id', authenticateToken, requireRole('coordinator'), (req: AuthenticatedRequest, res: Response) => {
  const deleted = db.deleteCourse(req.params.id);
  if (!deleted) {
    return res.status(404).json({ message: 'Course not found or already deleted.' });
  }
  res.json({ message: 'Course deleted permanently from catalog.' });
});

// ==================== ENROLMENT ROUTES ====================

// Get enrolments
app.get('/api/enrolments', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const isCoordinator = req.user!.role === 'coordinator';

  let enrolments: Enrolment[];
  if (isCoordinator) {
    enrolments = db.getEnrolments();
  } else {
    enrolments = db.getEnrolments(req.user!.id);
  }

  const { status, courseId, search } = req.query;
  let filtered = [...enrolments];

  if (status && typeof status === 'string' && status !== 'all') {
    filtered = filtered.filter(e => e.status.toLowerCase() === status.toLowerCase());
  }

  if (courseId && typeof courseId === 'string' && courseId !== 'all') {
    filtered = filtered.filter(e => e.courseId === courseId);
  }

  if (search && typeof search === 'string' && search.trim() !== '') {
    const term = search.trim().toLowerCase();
    filtered = filtered.filter(
      e =>
        e.studentName.toLowerCase().includes(term) ||
        e.studentEmail.toLowerCase().includes(term) ||
        e.courseTitle.toLowerCase().includes(term) ||
        e.id.toLowerCase().includes(term)
    );
  }

  res.json({ enrolments: filtered, total: filtered.length });
});

// Multi-step enrolment submission
app.post('/api/enrolments', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.id;
  const {
    courseId,
    qualification,
    experienceLevel,
    city,
    learningObjectiveReason,
    paymentMode,
    agreeTerms,
  } = req.body;

  if (!courseId) {
    return res.status(400).json({ message: 'Course ID is required.' });
  }

  if (!agreeTerms) {
    return res.status(400).json({ message: 'You must confirm the terms and academic prerequisites to enrol.' });
  }

  const course = db.findCourseById(courseId);
  if (!course) {
    return res.status(404).json({ message: 'Selected course not found.' });
  }

  if (course.availableSeats <= 0) {
    return res.status(400).json({ message: 'Sorry, this batch has reached full capacity. No seats available.' });
  }

  // Prevent duplicate enrolments
  if (db.hasEnrolment(studentId, courseId)) {
    return res.status(409).json({
      message: 'You have already enrolled in this course! Check your Student Dashboard to track your enrolment status.',
    });
  }

  const user = db.findUserById(studentId);

  const newEnrolment: Enrolment = {
    id: `enr_${Math.floor(100000 + Math.random() * 900000)}`,
    studentId,
    studentName: user?.fullName || req.user!.fullName,
    studentEmail: user?.email || req.user!.email,
    studentPhone: user?.phone || '+91 98000 00000',
    courseId: course.id,
    courseTitle: course.title,
    courseCategory: course.category,
    feeINR: course.feeINR,
    status: 'pending',
    enrolledAt: new Date().toISOString(),
    qualification: qualification || 'Undergraduate',
    experienceLevel: experienceLevel || 'Beginner',
    city: city || 'Bengaluru',
    learningObjectiveReason: learningObjectiveReason || 'Professional upskilling and career advancement.',
    paymentMode: paymentMode || 'demo_scholarship',
    paymentReference: `DEMO-BLR-${Math.floor(10000 + Math.random() * 90000)}`,
    coordinatorNotes: 'Application submitted successfully. Awaiting coordinator review.',
  };

  db.addEnrolment(newEnrolment);

  res.status(201).json({
    message: 'Course enrolment submitted successfully!',
    enrolment: newEnrolment,
  });
});

// Coordinator: Approve/Reject/Update Enrolment Status
app.patch('/api/enrolments/:id/status', authenticateToken, requireRole('coordinator'), (req: AuthenticatedRequest, res: Response) => {
  const { status, coordinatorNotes } = req.body;

  if (!status || !['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid enrolment status.' });
  }

  const updated = db.updateEnrolmentStatus(req.params.id, status, coordinatorNotes);
  if (!updated) {
    return res.status(404).json({ message: 'Enrolment record not found.' });
  }

  res.json({
    message: `Enrolment successfully marked as ${status.toUpperCase()}!`,
    enrolment: updated,
  });
});

// ==================== SAVED COURSES ====================

// Get saved courses
app.get('/api/saved-courses', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const savedCourses = db.getSavedCourses(req.user!.id);
  const savedCourseIds = db.getSavedCourseIds(req.user!.id);
  res.json({ savedCourses, savedCourseIds });
});

// Toggle save
app.post('/api/saved-courses/:courseId', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const result = db.toggleSaveCourse(req.user!.id, req.params.courseId);
  res.json({
    message: result.isSaved ? 'Course bookmarked to your list!' : 'Course removed from bookmarks.',
    isSaved: result.isSaved,
  });
});

// ==================== STATISTICS (COORDINATOR DASHBOARD) ====================

app.get('/api/stats', authenticateToken, requireRole('coordinator'), (req: Request, res: Response) => {
  const courses = db.getCourses();
  const enrolments = db.getEnrolments();
  const users = db.getUsers();

  const totalCourses = courses.length;
  const publishedCourses = courses.filter(c => c.isPublished).length;
  const totalLearners = users.filter(u => u.role === 'student').length;
  const totalEnrolments = enrolments.length;

  const pendingEnrolments = enrolments.filter(e => e.status === 'pending').length;
  const approvedEnrolments = enrolments.filter(e => e.status === 'approved').length;
  const rejectedEnrolments = enrolments.filter(e => e.status === 'rejected').length;

  const totalRevenue = enrolments
    .filter(e => e.status === 'approved')
    .reduce((sum, e) => sum + e.feeINR, 0);

  // Group enrolments by category
  const categoryCounts: { [key: string]: number } = {};
  courses.forEach(c => {
    categoryCounts[c.category] = (categoryCounts[c.category] || 0);
  });
  enrolments.forEach(e => {
    categoryCounts[e.courseCategory] = (categoryCounts[e.courseCategory] || 0) + 1;
  });

  const categoryBreakdown = Object.entries(categoryCounts).map(([name, count]) => ({
    name,
    count,
  }));

  // Recent activity stream
  const recentEnrolments = [...enrolments].slice(0, 5);

  res.json({
    overview: {
      totalCourses,
      publishedCourses,
      totalLearners,
      totalEnrolments,
      pendingEnrolments,
      approvedEnrolments,
      rejectedEnrolments,
      totalRevenue,
    },
    categoryBreakdown,
    recentEnrolments,
  });
});

// ==================== UX RESEARCH & USABILITY TESTING ROUTES ====================

app.get('/api/research/sessions', (req: Request, res: Response) => {
  const sessions = db.getUsabilityTests();
  res.json({ sessions });
});

app.post('/api/research/sessions', (req: Request, res: Response) => {
  const {
    participantId,
    participantRole,
    task1Status,
    task1TimeSeconds,
    task1Errors,
    task2Status,
    task2TimeSeconds,
    task2Errors,
    task3Status,
    task3TimeSeconds,
    task3Errors,
    susScores,
    observations,
    feedback,
    testPhase,
  } = req.body;

  if (!participantId || !susScores || !Array.isArray(susScores) || susScores.length !== 10) {
    return res.status(400).json({ message: 'Participant ID and 10 SUS scores (1-5) are required.' });
  }

  // Calculate System Usability Scale (SUS) Score
  // SUS formula: For odd items (1,3,5,7,9), score contribution is scale - 1.
  // For even items (2,4,6,8,10), score contribution is 5 - scale.
  // Multiply the sum of scores by 2.5 to get final score between 0 and 100.
  let susSum = 0;
  susScores.forEach((score, idx) => {
    const itemNum = idx + 1;
    if (itemNum % 2 !== 0) {
      susSum += (score - 1);
    } else {
      susSum += (5 - score);
    }
  });
  const susTotal = Math.round(susSum * 2.5 * 10) / 10;

  const newSession: UsabilityTestSession = {
    id: `test_${Date.now()}`,
    participantId: participantId.trim(),
    participantRole: participantRole || 'Learner / Aspirant',
    task1Status: task1Status || 'Completed',
    task1TimeSeconds: Number(task1TimeSeconds) || 60,
    task1Errors: Number(task1Errors) || 0,
    task2Status: task2Status || 'Completed',
    task2TimeSeconds: Number(task2TimeSeconds) || 45,
    task2Errors: Number(task2Errors) || 0,
    task3Status: task3Status || 'Completed',
    task3TimeSeconds: Number(task3TimeSeconds) || 90,
    task3Errors: Number(task3Errors) || 0,
    susScores,
    susTotal,
    observations: observations || '',
    feedback: feedback || '',
    testPhase: testPhase || 'Final Test (Post-Redesign)',
    createdAt: new Date().toISOString(),
  };

  db.addUsabilityTest(newSession);

  res.status(201).json({
    message: 'Usability test session logged successfully!',
    session: newSession,
  });
});

app.delete('/api/research/sessions/:id', (req: Request, res: Response) => {
  const deleted = db.deleteUsabilityTest(req.params.id);
  res.json({ success: deleted });
});

// Compare baseline vs redesign benchmarks
app.get('/api/research/metrics-comparison', (req: Request, res: Response) => {
  const sessions = db.getUsabilityTests();

  const baselineSessions = sessions.filter(s => s.testPhase.includes('First') || s.testPhase.includes('Baseline'));
  const finalSessions = sessions.filter(s => s.testPhase.includes('Final') || s.testPhase.includes('Post-Redesign'));

  const computeMetrics = (list: UsabilityTestSession[]) => {
    if (list.length === 0) {
      return {
        sampleSize: 0,
        task1SuccessRate: 0,
        task2SuccessRate: 0,
        task3SuccessRate: 0,
        overallSuccessRate: 0,
        avgCompletionTimeSeconds: 0,
        avgErrors: 0,
        avgSUS: 0,
      };
    }
    const t1Success = list.filter(s => s.task1Status === 'Completed').length / list.length;
    const t2Success = list.filter(s => s.task2Status === 'Completed').length / list.length;
    const t3Success = list.filter(s => s.task3Status === 'Completed').length / list.length;
    const overallSuccess = (t1Success + t2Success + t3Success) / 3;

    const avgTime = list.reduce((sum, s) => sum + s.task1TimeSeconds + s.task2TimeSeconds + s.task3TimeSeconds, 0) / (list.length * 3);
    const avgErr = list.reduce((sum, s) => sum + s.task1Errors + s.task2Errors + s.task3Errors, 0) / (list.length * 3);
    const avgSUS = list.reduce((sum, s) => sum + s.susTotal, 0) / list.length;

    return {
      sampleSize: list.length,
      task1SuccessRate: Math.round(t1Success * 100),
      task2SuccessRate: Math.round(t2Success * 100),
      task3SuccessRate: Math.round(t3Success * 100),
      overallSuccessRate: Math.round(overallSuccess * 100),
      avgCompletionTimeSeconds: Math.round(avgTime),
      avgErrors: Math.round(avgErr * 10) / 10,
      avgSUS: Math.round(avgSUS * 10) / 10,
    };
  };

  const baseline = computeMetrics(baselineSessions);
  const finalResults = computeMetrics(finalSessions);

  // Targets defined in project specifications
  const targets = {
    successRateImprovementTargetPercent: 25,
    minSUSTarget: 75.0,
  };

  const actualImprovementPercent = finalResults.sampleSize > 0 && baseline.sampleSize > 0
    ? Math.round(finalResults.overallSuccessRate - baseline.overallSuccessRate)
    : 0;

  res.json({
    baseline,
    finalResults,
    targets,
    actualImprovementPercent,
    isTarget1Met: actualImprovementPercent >= targets.successRateImprovementTargetPercent,
    isTarget2Met: finalResults.avgSUS >= targets.minSUSTarget,
  });
});

// System info & reset
app.get('/api/system/status', (req: Request, res: Response) => {
  res.json({
    status: 'online',
    academy: 'SkillBridge Bangalore Upskilling Academy',
    storageMode: 'Persistent JSON with Cloud-Ready Firebase Adapter',
    isFirebaseConfigured: isFirebaseConfigured(),
    firebaseConfig: getFirebaseConfig(),
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/system/reset-demo', (req: Request, res: Response) => {
  db.resetToDefault();
  res.json({ message: 'Database reset to initial Bangalore Academy demo records.' });
});

// ==================== ADMIN & COORDINATOR CONTROL ROUTES ====================

// Get all coordinator & staff accounts (Coordinator only)
app.get('/api/admin/coordinators', authenticateToken, requireRole('coordinator'), (req: Request, res: Response) => {
  const users = db.getUsers();
  const staff = users
    .filter(u => u.role === 'coordinator')
    .map(u => sanitizeUser(u));

  res.json({
    coordinators: staff,
    total: staff.length,
    ownerPasscodeHint: 'BLR-OWNER-2026',
  });
});

// Change user role (promote or demote between Coordinator and Student)
app.post('/api/admin/change-role', authenticateToken, requireRole('coordinator'), (req: AuthenticatedRequest, res: Response) => {
  const { targetUserId, newRole } = req.body;
  if (!targetUserId || !['student', 'coordinator'].includes(newRole)) {
    return res.status(400).json({ message: 'Target user ID and valid role (student | coordinator) are required.' });
  }

  const targetUser = db.findUserById(targetUserId);
  if (!targetUser) {
    return res.status(404).json({ message: 'User not found.' });
  }

  // The Academy Owner is strictly ONE and cannot be demoted or altered
  if (targetUser.role === 'owner' || targetUser.isSoleOwner || targetUser.id === 'usr_owner_01') {
    return res.status(403).json({
      message: 'Forbidden: The Academy Owner (Vikramaditya Hegde) is unique and immutable. Owner permissions cannot be modified.',
    });
  }

  const updated = db.updateUser(targetUserId, { role: newRole as UserRole });
  if (!updated) {
    return res.status(404).json({ message: 'Failed to update user.' });
  }

  res.json({
    message: `User permissions updated. Role is now ${newRole.toUpperCase()}.`,
    user: sanitizeUser(updated),
  });
});

// ==================== OWNER MASTER CONTROL ROUTES ====================

// Owner Platform Overview & All Activity
app.get('/api/owner/overview', authenticateToken, requireRole('owner'), (req: Request, res: Response) => {
  const users = db.getUsers().map(u => sanitizeUser(u));
  const courses = db.getCourses();
  const enrolments = db.getEnrolments();

  const totalRevenue = enrolments
    .filter(e => e.status === 'approved')
    .reduce((sum, e) => sum + e.feeINR, 0);

  // Global activity timeline synthesized from enrolments, courses, and user actions
  const activityStream = [
    ...enrolments.map(e => ({
      id: `act_enr_${e.id}`,
      type: 'enrolment',
      title: `Learner Enrolment: ${e.studentName}`,
      description: `Applied for ${e.courseTitle} (Status: ${e.status.toUpperCase()})`,
      timestamp: e.statusUpdatedAt || e.enrolledAt,
      actor: e.studentName,
      badgeColor: e.status === 'approved' ? 'emerald' : e.status === 'pending' ? 'amber' : 'rose',
    })),
    ...courses.map(c => ({
      id: `act_crs_${c.id}`,
      type: 'course',
      title: `Cohort Catalog: ${c.title}`,
      description: `Instructor: ${c.instructorName} | Fee: ₹${c.feeINR.toLocaleString('en-IN')} | Seats: ${c.availableSeats}/${c.totalSeats}`,
      timestamp: c.updatedAt || c.createdAt,
      actor: c.instructorName,
      badgeColor: 'blue',
    })),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  res.json({
    kpis: {
      totalRevenue,
      totalUsers: users.length,
      totalStudents: users.filter(u => u.role === 'student').length,
      totalCoordinators: users.filter(u => u.role === 'coordinator').length,
      totalCourses: courses.length,
      publishedCourses: courses.filter(c => c.isPublished).length,
      totalEnrolments: enrolments.length,
      approvedEnrolments: enrolments.filter(e => e.status === 'approved').length,
      pendingEnrolments: enrolments.filter(e => e.status === 'pending').length,
    },
    activityStream: activityStream.slice(0, 15),
    users,
    enrolments,
  });
});

// Owner: Set / Reset password for ANY user (Coordinator or Student)
app.post('/api/owner/set-password', authenticateToken, requireRole('owner'), (req: Request, res: Response) => {
  const { targetUserId, newPassword } = req.body;

  if (!targetUserId || !newPassword) {
    return res.status(400).json({ message: 'Target user ID and new password are required.' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters.' });
  }

  const user = db.findUserById(targetUserId);
  if (!user) {
    return res.status(404).json({ message: 'Target user account not found.' });
  }

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(newPassword, salt);
  db.updateUser(user.id, { passwordHash });

  res.json({
    message: `Password successfully updated for ${user.fullName} (${user.email})!`,
    user: sanitizeUser(user),
  });
});

// Owner: Directly provision a new Coordinator account
app.post('/api/owner/create-coordinator', authenticateToken, requireRole('owner'), (req: Request, res: Response) => {
  const { fullName, email, phone, password, city, bio } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({ message: 'Full name, email, and password are required.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }

  const existing = db.findUserByEmail(email);
  if (existing) {
    return res.status(409).json({ message: 'An account with this email address already exists.' });
  }

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(password, salt);

  const newCoordinator: User = {
    id: `usr_coord_${Date.now()}`,
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone ? phone.trim() : '+91 98450 00000',
    passwordHash,
    role: 'coordinator',
    createdAt: new Date().toISOString(),
    city: city || 'Bengaluru',
    bio: bio || 'Course Coordinator appointed by Academy Owner.',
    organization: 'SkillBridge Academy Bengaluru',
  };

  db.addUser(newCoordinator);

  res.status(201).json({
    message: `Coordinator account created successfully for ${newCoordinator.fullName}!`,
    coordinator: sanitizeUser(newCoordinator),
  });
});

// Owner: Export Complete System Backup (JSON)
app.get('/api/owner/export-backup', authenticateToken, requireRole('owner'), (req: Request, res: Response) => {
  const users = db.getUsers().map(u => sanitizeUser(u));
  const courses = db.getCourses();
  const enrolments = db.getEnrolments();
  const savedCourses = db.getAllSavedCourses();

  res.json({
    exportDate: new Date().toISOString(),
    academy: 'SkillBridge Bengaluru',
    systemVersion: '2.0-Production',
    data: {
      users,
      courses,
      enrolments,
      savedCourses,
    },
  });
});

// Owner: Update Academy Settings & Owner Profile
app.post('/api/owner/update-settings', authenticateToken, requireRole('owner'), (req: AuthenticatedRequest, res: Response) => {
  const { academyName, coordinatorSecretKey, ownerName, ownerEmail, ownerPassword, ownerPhone } = req.body;

  if (academyName || coordinatorSecretKey) {
    db.updateSettings({
      ...(academyName && { academyName: academyName.trim() }),
      ...(coordinatorSecretKey && { coordinatorSecretKey: coordinatorSecretKey.trim() }),
    });
  }

  const owner = db.findOwner();
  if (owner) {
    const updates: Partial<User> = {};
    if (ownerName) updates.fullName = ownerName.trim();
    if (ownerEmail) updates.email = ownerEmail.trim().toLowerCase();
    if (ownerPhone) updates.phone = ownerPhone.trim();
    if (ownerPassword && ownerPassword.length >= 6) {
      const salt = bcrypt.genSaltSync(10);
      updates.passwordHash = bcrypt.hashSync(ownerPassword, salt);
    }
    db.updateUser(owner.id, updates);
  }

  res.json({
    message: 'Academy settings and Owner credentials updated successfully!',
    settings: db.getSettings(),
    owner: owner ? sanitizeUser(db.findUserById(owner.id)!) : null,
  });
});

// Owner: Clean Slate (Wipe Sample/Demo Users and Applications for Clean Production)
app.post('/api/owner/clean-slate', authenticateToken, requireRole('owner'), (req: Request, res: Response) => {
  const { keepCourses } = req.body;
  db.cleanSlate(keepCourses !== false);
  res.json({
    message: 'Sample users, applications, and enrolments cleared. The platform is now in a clean production state!',
  });
});

// Start Server (only listen directly outside serverless environments)
if (!process.env.VERCEL && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  app.listen(PORT, () => {
    console.log(`[SkillBridge Server] Running on http://localhost:${PORT}`);
    console.log(`[Database] Persistent JSON initialized at server/data/database.json`);
    console.log(`[Firebase Adapter] Status: ${isFirebaseConfigured() ? 'Connected' : 'Local Persistent Emulation Ready'}`);
  });
}

export default app;

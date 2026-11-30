export type UserRole = 'student' | 'coordinator' | 'owner';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
  bio?: string;
  organization?: string;
  city?: string;
  department?: string;
  isSoleOwner?: boolean;
}

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface SyllabusItem {
  week: number;
  title: string;
  topics: string[];
  durationHours: number;
}

export interface Course {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  category: string;
  level: CourseLevel;
  durationWeeks: number;
  durationHoursTotal: number;
  feeINR: number;
  image: string;
  learningObjectives: string[];
  skillsGained: string[];
  syllabus: SyllabusItem[];
  availableSeats: number;
  totalSeats: number;
  isPublished: boolean;
  instructorName: string;
  instructorRole: string;
  instructorBio: string;
  batchStartDate: string;
  createdAt: string;
  updatedAt: string;
}

export type EnrolmentStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface Enrolment {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  courseId: string;
  courseTitle: string;
  courseCategory: string;
  feeINR: number;
  status: EnrolmentStatus;
  enrolledAt: string;
  statusUpdatedAt?: string;
  coordinatorNotes?: string;
  // Step 2 & 3 learner details:
  qualification: string;
  experienceLevel: string;
  city: string;
  learningObjectiveReason: string;
  paymentMode: 'demo_scholarship' | 'demo_upi' | 'demo_card' | 'corporate_sponsor';
  paymentReference: string;
}

export interface SavedCourse {
  id: string;
  studentId: string;
  courseId: string;
  savedAt: string;
}

export interface UsabilityTestSession {
  id: string;
  participantId: string;
  participantRole: string;
  task1Status: 'Completed' | 'Assisted' | 'Failed';
  task1TimeSeconds: number;
  task1Errors: number;
  task2Status: 'Completed' | 'Assisted' | 'Failed';
  task2TimeSeconds: number;
  task2Errors: number;
  task3Status: 'Completed' | 'Assisted' | 'Failed';
  task3TimeSeconds: number;
  task3Errors: number;
  susScores: number[]; // 10 questions (1-5)
  susTotal: number;
  observations: string;
  feedback: string;
  testPhase: 'First Test (Baseline)' | 'Final Test (Post-Redesign)';
  createdAt: string;
}

export interface PlatformSettings {
  academyName: string;
  coordinatorSecretKey: string;
  isOwnerInitialized: boolean;
  contactEmail?: string;
  contactPhone?: string;
}

export type UserRole = 'student' | 'coordinator' | 'owner';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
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
  qualification: string;
  experienceLevel: string;
  city: string;
  learningObjectiveReason: string;
  paymentMode: 'demo_scholarship' | 'demo_upi' | 'demo_card' | 'corporate_sponsor';
  paymentReference: string;
}

export interface CoordinatorStats {
  overview: {
    totalCourses: number;
    publishedCourses: number;
    totalLearners: number;
    totalEnrolments: number;
    pendingEnrolments: number;
    approvedEnrolments: number;
    rejectedEnrolments: number;
    totalRevenue: number;
  };
  categoryBreakdown: { name: string; count: number }[];
  recentEnrolments: Enrolment[];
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
  susScores: number[];
  susTotal: number;
  observations: string;
  feedback: string;
  testPhase: 'First Test (Baseline)' | 'Final Test (Post-Redesign)';
  createdAt: string;
}

export interface MetricsComparison {
  baseline: {
    sampleSize: number;
    task1SuccessRate: number;
    task2SuccessRate: number;
    task3SuccessRate: number;
    overallSuccessRate: number;
    avgCompletionTimeSeconds: number;
    avgErrors: number;
    avgSUS: number;
  };
  finalResults: {
    sampleSize: number;
    task1SuccessRate: number;
    task2SuccessRate: number;
    task3SuccessRate: number;
    overallSuccessRate: number;
    avgCompletionTimeSeconds: number;
    avgErrors: number;
    avgSUS: number;
  };
  targets: {
    successRateImprovementTargetPercent: number;
    minSUSTarget: number;
  };
  actualImprovementPercent: number;
  isTarget1Met: boolean;
  isTarget2Met: boolean;
}

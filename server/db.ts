import fs from 'fs';
import os from 'os';
import path from 'path';
import { Course, Enrolment, PlatformSettings, SavedCourse, UsabilityTestSession, User } from './types';
import { defaultCourses, defaultEnrolments, defaultSavedCourseIds, defaultUsers } from './data/seedData';

interface DatabaseSchema {
  users: User[];
  courses: Course[];
  enrolments: Enrolment[];
  savedCourses: SavedCourse[];
  usabilityTests: UsabilityTestSession[];
  settings?: PlatformSettings;
}

const defaultSettings: PlatformSettings = {
  academyName: 'SkillBridge Upskilling Academy',
  coordinatorSecretKey: process.env.ADMIN_SECRET_KEY || 'BLR-OWNER-2026',
  isOwnerInitialized: true,
};

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const SEED_DB_FILE = path.join(DATA_DIR, 'database.json');
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DB_FILE = IS_SERVERLESS ? path.join(os.tmpdir(), 'skillbridge-database.json') : SEED_DB_FILE;

// Ensure writable data directory exists in local/server environments
if (!IS_SERVERLESS) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.warn('Could not create data directory:', err);
  }
}

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): DatabaseSchema {
    const sourceFile = fs.existsSync(DB_FILE)
      ? DB_FILE
      : fs.existsSync(SEED_DB_FILE)
      ? SEED_DB_FILE
      : null;

    try {
      if (sourceFile) {
        const fileContent = fs.readFileSync(sourceFile, 'utf-8');
        const parsed = JSON.parse(fileContent);
        return {
          users: parsed.users || defaultUsers,
          courses: parsed.courses || defaultCourses,
          enrolments: parsed.enrolments || defaultEnrolments,
          savedCourses: parsed.savedCourses || defaultSavedCourseIds.map((s, idx) => ({
            id: `sav_${idx + 1}`,
            studentId: s.studentId,
            courseId: s.courseId,
            savedAt: s.savedAt,
          })),
          usabilityTests: parsed.usabilityTests || [],
          settings: parsed.settings || defaultSettings,
        };
      }
    } catch (err) {
      console.warn('Failed to parse existing database.json, initializing default data:', err);
    }

    const initialData: DatabaseSchema = {
      users: defaultUsers,
      courses: defaultCourses,
      enrolments: defaultEnrolments,
      savedCourses: defaultSavedCourseIds.map((s, idx) => ({
        id: `sav_${idx + 1}`,
        studentId: s.studentId,
        courseId: s.courseId,
        savedAt: s.savedAt,
      })),
      settings: defaultSettings,
      usabilityTests: [
        {
          id: 'test_baseline_01',
          participantId: 'P01',
          participantRole: 'Junior Frontend Developer',
          task1Status: 'Completed',
          task1TimeSeconds: 165,
          task1Errors: 2,
          task2Status: 'Completed',
          task2TimeSeconds: 140,
          task2Errors: 1,
          task3Status: 'Assisted',
          task3TimeSeconds: 290,
          task3Errors: 3,
          susScores: [3, 4, 2, 4, 3, 3, 2, 4, 3, 3],
          susTotal: 52.5,
          observations: 'Got stuck looking for syllabus pricing breakup. Dropped off on step 3 wondering if payment was required.',
          feedback: 'Course cards didn’t clearly tell me prerequisite level. Enrolment felt too long.',
          testPhase: 'First Test (Baseline)',
          createdAt: '2026-02-10T10:00:00.000Z'
        },
        {
          id: 'test_baseline_02',
          participantId: 'P02',
          participantRole: 'Quality Assurance Tester',
          task1Status: 'Assisted',
          task1TimeSeconds: 210,
          task1Errors: 3,
          task2Status: 'Completed',
          task2TimeSeconds: 155,
          task2Errors: 2,
          task3Status: 'Failed',
          task3TimeSeconds: 340,
          task3Errors: 4,
          susScores: [2, 4, 2, 5, 2, 4, 2, 4, 2, 4],
          susTotal: 47.5,
          observations: 'Abandoned enrolment after confusion on whether seat was reserved before confirmation.',
          feedback: 'Too many ambiguous fields. I wanted to see my application status right away without searching through emails.',
          testPhase: 'First Test (Baseline)',
          createdAt: '2026-02-11T14:30:00.000Z'
        }
      ],
    };

    this.saveData(initialData);
    return initialData;
  }

  private saveData(dataToSave: DatabaseSchema) {
    this.data = dataToSave;
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error writing to database.json:', err);
    }
  }

  public resetToDefault() {
    const initialData: DatabaseSchema = {
      users: defaultUsers,
      courses: defaultCourses,
      enrolments: defaultEnrolments,
      savedCourses: defaultSavedCourseIds.map((s, idx) => ({
        id: `sav_${idx + 1}`,
        studentId: s.studentId,
        courseId: s.courseId,
        savedAt: s.savedAt,
      })),
      usabilityTests: [],
      settings: this.data?.settings || defaultSettings,
    };
    this.saveData(initialData);
    return this.data;
  }

  // Settings & System Configuration
  public getSettings(): PlatformSettings {
    if (!this.data.settings) {
      this.data.settings = { ...defaultSettings };
      this.saveData(this.data);
    }
    return this.data.settings;
  }

  public updateSettings(updates: Partial<PlatformSettings>): PlatformSettings {
    const current = this.getSettings();
    this.data.settings = { ...current, ...updates };
    this.saveData(this.data);
    return this.data.settings;
  }

  public findOwner(): User | undefined {
    return this.data.users.find(u => u.role === 'owner' || u.isSoleOwner);
  }

  public setupOwner(ownerData: {
    fullName: string;
    email: string;
    passwordHash: string;
    phone?: string;
    organization?: string;
    coordinatorSecretKey?: string;
  }): User {
    const existingOwner = this.findOwner();
    let ownerUser: User;

    if (existingOwner) {
      ownerUser = {
        ...existingOwner,
        fullName: ownerData.fullName.trim(),
        email: ownerData.email.trim().toLowerCase(),
        passwordHash: ownerData.passwordHash,
        phone: ownerData.phone?.trim() || existingOwner.phone || '',
        organization: ownerData.organization?.trim() || existingOwner.organization || 'Upskilling Academy',
      };
      const idx = this.data.users.findIndex(u => u.id === existingOwner.id);
      this.data.users[idx] = ownerUser;
    } else {
      ownerUser = {
        id: `usr_owner_${Date.now()}`,
        fullName: ownerData.fullName.trim(),
        email: ownerData.email.trim().toLowerCase(),
        passwordHash: ownerData.passwordHash,
        role: 'owner',
        createdAt: new Date().toISOString(),
        phone: ownerData.phone?.trim() || '',
        organization: ownerData.organization?.trim() || 'Upskilling Academy',
        isSoleOwner: true,
      };
      this.data.users.unshift(ownerUser);
    }

    if (ownerData.coordinatorSecretKey) {
      this.updateSettings({
        coordinatorSecretKey: ownerData.coordinatorSecretKey.trim(),
      });
    }

    if (ownerData.organization) {
      this.updateSettings({
        academyName: ownerData.organization.trim(),
      });
    }

    this.updateSettings({ isOwnerInitialized: true });
    this.saveData(this.data);
    return ownerUser;
  }

  public cleanSlate(keepCourses = true) {
    const owner = this.findOwner();
    this.data.users = owner ? [owner] : [];
    this.data.enrolments = [];
    this.data.savedCourses = [];
    if (!keepCourses) {
      this.data.courses = [];
    }
    this.saveData(this.data);
  }

  // Users
  public getUsers(): User[] {
    return this.data.users;
  }

  public findUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public findUserByEmail(email: string): User | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public addUser(user: User): User {
    this.data.users.push(user);
    this.saveData(this.data);
    return user;
  }

  public updateUser(id: string, updates: Partial<User>): User | null {
    const idx = this.data.users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    this.data.users[idx] = { ...this.data.users[idx], ...updates };
    this.saveData(this.data);
    return this.data.users[idx];
  }

  // Courses
  public getCourses(filterPublished = false): Course[] {
    if (filterPublished) {
      return this.data.courses.filter(c => c.isPublished);
    }
    return this.data.courses;
  }

  public findCourseById(id: string): Course | undefined {
    return this.data.courses.find(c => c.id === id);
  }

  public addCourse(course: Course): Course {
    this.data.courses.unshift(course);
    this.saveData(this.data);
    return course;
  }

  public updateCourse(id: string, updates: Partial<Course>): Course | null {
    const idx = this.data.courses.findIndex(c => c.id === id);
    if (idx === -1) return null;
    this.data.courses[idx] = {
      ...this.data.courses[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.saveData(this.data);
    return this.data.courses[idx];
  }

  public deleteCourse(id: string): boolean {
    const initialLen = this.data.courses.length;
    this.data.courses = this.data.courses.filter(c => c.id !== id);
    // Also clean up saved courses for this course
    this.data.savedCourses = this.data.savedCourses.filter(sc => sc.courseId !== id);
    this.saveData(this.data);
    return this.data.courses.length < initialLen;
  }

  // Enrolments
  public getEnrolments(studentId?: string): Enrolment[] {
    if (studentId) {
      return this.data.enrolments.filter(e => e.studentId === studentId);
    }
    return this.data.enrolments;
  }

  public findEnrolmentById(id: string): Enrolment | undefined {
    return this.data.enrolments.find(e => e.id === id);
  }

  public hasEnrolment(studentId: string, courseId: string): boolean {
    return this.data.enrolments.some(
      e => e.studentId === studentId && e.courseId === courseId && e.status !== 'cancelled'
    );
  }

  public addEnrolment(enrolment: Enrolment): Enrolment {
    this.data.enrolments.unshift(enrolment);
    // Decrement available seats for course
    const course = this.findCourseById(enrolment.courseId);
    if (course && course.availableSeats > 0) {
      course.availableSeats -= 1;
      this.updateCourse(course.id, { availableSeats: course.availableSeats });
    }
    this.saveData(this.data);
    return enrolment;
  }

  public updateEnrolmentStatus(id: string, status: Enrolment['status'], coordinatorNotes?: string): Enrolment | null {
    const idx = this.data.enrolments.findIndex(e => e.id === id);
    if (idx === -1) return null;
    this.data.enrolments[idx] = {
      ...this.data.enrolments[idx],
      status,
      statusUpdatedAt: new Date().toISOString(),
      ...(coordinatorNotes !== undefined ? { coordinatorNotes } : {}),
    };
    this.saveData(this.data);
    return this.data.enrolments[idx];
  }

  // Saved Courses
  public getAllSavedCourses(): SavedCourse[] {
    return this.data.savedCourses;
  }

  public getSavedCourses(studentId: string): Course[] {
    const savedIds = this.data.savedCourses
      .filter(s => s.studentId === studentId)
      .map(s => s.courseId);
    return this.data.courses.filter(c => savedIds.includes(c.id));
  }

  public getSavedCourseIds(studentId: string): string[] {
    return this.data.savedCourses
      .filter(s => s.studentId === studentId)
      .map(s => s.courseId);
  }

  public toggleSaveCourse(studentId: string, courseId: string): { isSaved: boolean } {
    const existingIdx = this.data.savedCourses.findIndex(
      s => s.studentId === studentId && s.courseId === courseId
    );
    if (existingIdx !== -1) {
      this.data.savedCourses.splice(existingIdx, 1);
      this.saveData(this.data);
      return { isSaved: false };
    } else {
      this.data.savedCourses.push({
        id: `sav_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        studentId,
        courseId,
        savedAt: new Date().toISOString(),
      });
      this.saveData(this.data);
      return { isSaved: true };
    }
  }

  // Usability Testing & SUS Sessions
  public getUsabilityTests(): UsabilityTestSession[] {
    return this.data.usabilityTests;
  }

  public addUsabilityTest(test: UsabilityTestSession): UsabilityTestSession {
    this.data.usabilityTests.unshift(test);
    this.saveData(this.data);
    return test;
  }

  public deleteUsabilityTest(id: string): boolean {
    const initialLen = this.data.usabilityTests.length;
    this.data.usabilityTests = this.data.usabilityTests.filter(t => t.id !== id);
    this.saveData(this.data);
    return this.data.usabilityTests.length < initialLen;
  }
}

export const db = new Database();

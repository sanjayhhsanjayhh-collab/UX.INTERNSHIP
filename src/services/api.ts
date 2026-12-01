import {
  CoordinatorStats,
  Course,
  Enrolment,
  MetricsComparison,
  UsabilityTestSession,
  User,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('skillbridge_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // Auth
  async register(data: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    role?: string;
    ownerSecretKey?: string;
  }) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Registration failed');
    return result;
  },

  async getCoordinators() {
    const res = await fetch(`${API_BASE}/admin/coordinators`, {
      headers: getAuthHeaders(),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to fetch coordinators');
    return result;
  },

  async changeUserRole(targetUserId: string, newRole: 'student' | 'coordinator') {
    const res = await fetch(`${API_BASE}/admin/change-role`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ targetUserId, newRole }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to change role');
    return result;
  },

  async login(data: { email: string; password: string; requiredRole?: string }) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Login failed');
    return result;
  },

  async demoLogin(role: string, email?: string) {
    const res = await fetch(`${API_BASE}/auth/demo-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, email }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Demo login failed');
    return result;
  },

  async getMe(): Promise<{ user: User }> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders(),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to fetch user');
    return result;
  },

  async updateProfile(data: Partial<User>) {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to update profile');
    return result;
  },

  async changePassword(data: { currentPassword: string; newPassword: string }) {
    const res = await fetch(`${API_BASE}/auth/change-password`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to change password');
    return result;
  },

  // Courses
  async getCourses(params?: {
    search?: string;
    category?: string;
    level?: string;
    duration?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
  }): Promise<{ courses: Course[]; total: number; savedCourseIds: string[] }> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.category) query.append('category', params.category);
    if (params?.level) query.append('level', params.level);
    if (params?.duration) query.append('duration', params.duration);
    if (params?.minPrice !== undefined) query.append('minPrice', String(params.minPrice));
    if (params?.maxPrice !== undefined) query.append('maxPrice', String(params.maxPrice));
    if (params?.sort) query.append('sort', params.sort);

    const res = await fetch(`${API_BASE}/courses?${query.toString()}`, {
      headers: getAuthHeaders(),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to fetch courses');
    return result;
  },

  async getCourseById(id: string): Promise<{
    course: Course;
    isSaved: boolean;
    isEnrolled: boolean;
    userEnrolment: Enrolment | null;
    relatedCourses: Course[];
  }> {
    const res = await fetch(`${API_BASE}/courses/${id}`, {
      headers: getAuthHeaders(),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to fetch course details');
    return result;
  },

  async createCourse(data: Partial<Course>) {
    const res = await fetch(`${API_BASE}/courses`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to create course');
    return result;
  },

  async updateCourse(id: string, data: Partial<Course>) {
    const res = await fetch(`${API_BASE}/courses/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to update course');
    return result;
  },

  async togglePublishCourse(id: string) {
    const res = await fetch(`${API_BASE}/courses/${id}/publish`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to toggle publication');
    return result;
  },

  async deleteCourse(id: string) {
    const res = await fetch(`${API_BASE}/courses/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to delete course');
    return result;
  },

  // Enrolments
  async getEnrolments(params?: { status?: string; courseId?: string; search?: string }): Promise<{
    enrolments: Enrolment[];
    total: number;
  }> {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.courseId) query.append('courseId', params.courseId);
    if (params?.search) query.append('search', params.search);

    const res = await fetch(`${API_BASE}/enrolments?${query.toString()}`, {
      headers: getAuthHeaders(),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to fetch enrolments');
    return result;
  },

  async createEnrolment(data: {
    courseId: string;
    qualification: string;
    experienceLevel: string;
    city: string;
    learningObjectiveReason: string;
    paymentMode: string;
    agreeTerms: boolean;
  }): Promise<{ message: string; enrolment: Enrolment }> {
    const res = await fetch(`${API_BASE}/enrolments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Enrolment failed');
    return result;
  },

  async updateEnrolmentStatus(id: string, status: Enrolment['status'], coordinatorNotes?: string) {
    const res = await fetch(`${API_BASE}/enrolments/${id}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status, coordinatorNotes }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to update enrolment status');
    return result;
  },

  // Saved Courses
  async getSavedCourses(): Promise<{ savedCourses: Course[]; savedCourseIds: string[] }> {
    const res = await fetch(`${API_BASE}/saved-courses`, {
      headers: getAuthHeaders(),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to fetch saved courses');
    return result;
  },

  async toggleSaveCourse(courseId: string): Promise<{ message: string; isSaved: boolean }> {
    const res = await fetch(`${API_BASE}/saved-courses/${courseId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to toggle save');
    return result;
  },

  // Coordinator Stats
  async getCoordinatorStats(): Promise<CoordinatorStats> {
    const res = await fetch(`${API_BASE}/stats`, {
      headers: getAuthHeaders(),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to fetch statistics');
    return result;
  },

  // Usability & SUS
  async getUsabilitySessions(): Promise<{ sessions: UsabilityTestSession[] }> {
    const res = await fetch(`${API_BASE}/research/sessions`);
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to fetch usability sessions');
    return result;
  },

  async logUsabilitySession(data: Partial<UsabilityTestSession>) {
    const res = await fetch(`${API_BASE}/research/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to log session');
    return result;
  },

  async deleteUsabilitySession(id: string) {
    const res = await fetch(`${API_BASE}/research/sessions/${id}`, {
      method: 'DELETE',
    });
    const result = await res.json();
    return result;
  },

  async getMetricsComparison(): Promise<MetricsComparison> {
    const res = await fetch(`${API_BASE}/research/metrics-comparison`);
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to fetch metrics comparison');
    return result;
  },

  // Owner Master Control Methods
  async getOwnerOverview() {
    const res = await fetch(`${API_BASE}/owner/overview`, {
      headers: getAuthHeaders(),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to fetch owner overview');
    return result;
  },

  async ownerSetPassword(targetUserId: string, newPassword: string) {
    const res = await fetch(`${API_BASE}/owner/set-password`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ targetUserId, newPassword }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to update password');
    return result;
  },

  async ownerCreateCoordinator(data: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    city?: string;
    bio?: string;
  }) {
    const res = await fetch(`${API_BASE}/owner/create-coordinator`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to create coordinator');
    return result;
  },

  async ownerExportBackup() {
    const res = await fetch(`${API_BASE}/owner/export-backup`, {
      headers: getAuthHeaders(),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to export backup');
    return result;
  },

  async ownerUpdateSettings(data: {
    academyName?: string;
    coordinatorSecretKey?: string;
    ownerName?: string;
    ownerEmail?: string;
    ownerPassword?: string;
    ownerPhone?: string;
  }) {
    const res = await fetch(`${API_BASE}/owner/update-settings`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to update settings');
    return result;
  },

  async ownerCleanSlate(keepCourses = true) {
    const res = await fetch(`${API_BASE}/owner/clean-slate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ keepCourses }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to clear sample data');
    return result;
  },

  // System Setup
  async getSetupStatus() {
    const res = await fetch(`${API_BASE}/system/setup-status`);
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to fetch setup status');
    return result;
  },

  async setupOwner(data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    organization?: string;
    coordinatorSecretKey?: string;
    wipeDemoData?: boolean;
  }) {
    const res = await fetch(`${API_BASE}/auth/setup-owner`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to setup owner credentials');
    return result;
  },

  // System
  async resetDemoData() {
    const res = await fetch(`${API_BASE}/system/reset-demo`, {
      method: 'POST',
    });
    const result = await res.json();
    return result;
  },

  async getSystemStatus() {
    const res = await fetch(`${API_BASE}/system/status`);
    return await res.json();
  },
};

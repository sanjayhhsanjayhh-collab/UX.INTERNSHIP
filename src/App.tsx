import React, { useState, useEffect } from 'react';
import { Course } from './types';
import { api } from './services/api';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';

// Pages
import { HomePage } from './pages/HomePage';
import { CourseListingPage } from './pages/CourseListingPage';
import { CourseDetailsPage } from './pages/CourseDetailsPage';
import { EnrolmentPage } from './pages/EnrolmentPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { CoordinatorDashboardPage } from './pages/CoordinatorDashboardPage';
import { CourseManagementPage } from './pages/CourseManagementPage';
import { EnrolmentManagementPage } from './pages/EnrolmentManagementPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { UXResearchHubPage } from './pages/UXResearchHubPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { OwnerPortalPage } from './pages/OwnerPortalPage';

export const AppContent: React.FC = () => {
  const { user } = useAuth();

  // Detect Portal Mode based on port (5174 = Admin/Owner, 5173 = Student), env var, or query param
  const isPortAdmin = window.location.port === '5174';
  const isEnvAdmin = import.meta.env.VITE_PORTAL_MODE === 'admin';
  const urlParams = new URLSearchParams(window.location.search);
  const portalQuery = urlParams.get('portal');
  const [portalMode, setPortalMode] = useState<'student' | 'admin'>(() => {
    if (portalQuery === 'admin' || isPortAdmin || isEnvAdmin) return 'admin';
    return 'student';
  });

  const [currentPage, setCurrentPage] = useState<string>(() => {
    if (portalMode === 'admin') {
      try {
        const raw = localStorage.getItem('skillbridge_user');
        const u = raw ? JSON.parse(raw) : null;
        if (u?.role === 'owner') return 'owner-portal';
        if (u?.role === 'coordinator') return 'coordinator-dashboard';
      } catch {}
      return 'login';
    }
    return 'home';
  });

  const [pageParam, setPageParam] = useState<string | undefined>(undefined);
  const [courses, setCourses] = useState<Course[]>([]);
  const [savedCourseIds, setSavedCourseIds] = useState<string[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  // Automatic staff portal route protection
  useEffect(() => {
    if (portalMode === 'admin') {
      const isStaff = user?.role === 'coordinator' || user?.role === 'owner';
      const staffProtectedPages = [
        'coordinator-dashboard',
        'owner-portal',
        'course-management',
        'enrolment-management',
      ];

      if (!isStaff && staffProtectedPages.includes(currentPage)) {
        setCurrentPage('login');
      }

      if (currentPage === 'home') {
        if (user?.role === 'owner') setCurrentPage('owner-portal');
        else if (user?.role === 'coordinator') setCurrentPage('coordinator-dashboard');
        else setCurrentPage('login');
      }
    }
  }, [portalMode, user, currentPage]);

  const fetchCatalog = async () => {
    try {
      const data = await api.getCourses();
      setCourses(data.courses);
      setSavedCourseIds(data.savedCourseIds || []);
    } catch (err) {
      console.warn('Failed to fetch initial course list:', err);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, [user]);

  const handleNavigate = (page: string, param?: string) => {
    setCurrentPage(page);
    setPageParam(param);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSave = async (courseId: string) => {
    try {
      const res = await api.toggleSaveCourse(courseId);
      if (res.isSaved) {
        setSavedCourseIds(prev => [...prev, courseId]);
      } else {
        setSavedCourseIds(prev => prev.filter(id => id !== courseId));
      }
      setNotification(res.message);
      setTimeout(() => setNotification(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Could not bookmark course');
    }
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Main Responsive Header Navigation */}
      <Navbar
        onNavigate={handleNavigate}
        currentPage={currentPage}
        portalMode={portalMode}
      />

      {/* Floating Notification Toast */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-bottom-4 duration-300">
          {notification}
        </div>
      )}

      {/* Page Routing */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            courses={courses}
            savedCourseIds={savedCourseIds}
            onToggleSave={handleToggleSave}
          />
        )}

        {currentPage === 'courses' && (
          <CourseListingPage
            onNavigate={handleNavigate}
            courses={courses}
            savedCourseIds={savedCourseIds}
            onToggleSave={handleToggleSave}
            initialSearch={pageParam}
          />
        )}

        {currentPage === 'course-details' && pageParam && (
          <CourseDetailsPage
            courseId={pageParam}
            onNavigate={handleNavigate}
            savedCourseIds={savedCourseIds}
            onToggleSave={handleToggleSave}
          />
        )}

        {currentPage === 'enrol' && pageParam && (
          <EnrolmentPage
            courseId={pageParam}
            onNavigate={handleNavigate}
            onEnrolmentSuccess={(enr) => {
              showNotification(`Application submitted! Tracking ID: ${enr.id}`);
              fetchCatalog();
            }}
          />
        )}

        {currentPage === 'student-dashboard' && (
          <StudentDashboardPage
            onNavigate={handleNavigate}
            savedCourseIds={savedCourseIds}
            onToggleSave={handleToggleSave}
            initialTab={pageParam}
          />
        )}

        {currentPage === 'coordinator-dashboard' && (
          <CoordinatorDashboardPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'owner-portal' && (
          <OwnerPortalPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'course-management' && (
          <CourseManagementPage
            onNavigate={handleNavigate}
            onRefreshCourses={fetchCatalog}
          />
        )}

        {currentPage === 'enrolment-management' && (
          <EnrolmentManagementPage
            onNavigate={handleNavigate}
            initialEnrolmentId={pageParam}
          />
        )}

        {currentPage === 'login' && (
          <LoginPage onNavigate={handleNavigate} portalMode={portalMode} />
        )}

        {currentPage === 'register' && (
          <RegisterPage onNavigate={handleNavigate} portalMode={portalMode} />
        )}

        {currentPage === 'profile' && (
          <ProfilePage onNavigate={handleNavigate} />
        )}

        {currentPage === 'research' && (
          <UXResearchHubPage />
        )}

        {currentPage === 'about' && (
          <AboutPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'contact' && (
          <ContactPage />
        )}
      </main>

      {/* Global Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
};

export default function App() {
  return <AppContent />;
}

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import {
  BookOpen,
  Menu,
  X,
  User as UserIcon,
  LogOut,
  Shield,
  Eye,
  Globe,
  Sliders,
  Sparkles,
  BarChart3,
  Bookmark,
  CheckCircle,
} from 'lucide-react';

interface NavbarProps {
  onNavigate: (page: string, param?: string) => void;
  currentPage: string;
  portalMode?: 'student' | 'admin';
}

export const Navbar: React.FC<NavbarProps> = ({
  onNavigate,
  currentPage,
  portalMode = 'student',
}) => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { isLowVisionMode, toggleLowVisionMode, textScale, setTextScale } = useAccessibility();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAccessMenu, setShowAccessMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleNav = (page: string, param?: string) => {
    onNavigate(page, param);
    setMobileMenuOpen(false);
    setShowUserMenu(false);
  };

  const isCoordinator = user?.role === 'coordinator';
  const isOwner = user?.role === 'owner';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (portalMode === 'admin') {
                  if (isOwner) handleNav('owner-portal');
                  else if (isCoordinator) handleNav('coordinator-dashboard');
                  else handleNav('login');
                } else {
                  handleNav('home');
                }
              }}
              className="flex items-center gap-2.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg p-1"
              aria-label="SkillBridge Home"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-700 via-brand-600 to-brand-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-1.5">
                  Skill<span className="text-brand-600">Bridge</span>
                  {portalMode === 'admin' && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-black bg-purple-100 text-purple-900 border border-purple-300">
                      ADMIN PORTAL
                    </span>
                  )}
                </span>
                <span className="block text-[10px] font-semibold text-slate-700 tracking-wider uppercase">
                  {portalMode === 'admin' ? 'Coordinator & Owner Management Portal' : 'Bengaluru Upskilling Academy'}
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Main Navigation">
            {portalMode === 'admin' ? (
              <>
                {isOwner && (
                  <button
                    onClick={() => handleNav('owner-portal')}
                    className={`px-3 py-2 rounded-lg text-sm font-black transition-colors flex items-center gap-1.5 ${
                      currentPage === 'owner-portal'
                        ? 'bg-purple-100 text-purple-900 border border-purple-300'
                        : 'text-purple-700 hover:bg-purple-50 font-bold'
                    }`}
                  >
                    <span>👑 Owner Console</span>
                  </button>
                )}
                {(isCoordinator || isOwner) && (
                  <>
                    <button
                      onClick={() => handleNav('coordinator-dashboard')}
                      className={`px-3 py-2 rounded-lg text-sm font-bold transition-colors ${
                        currentPage === 'coordinator-dashboard'
                          ? 'bg-brand-50 text-brand-700 font-extrabold'
                          : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      Dashboard
                    </button>
                    <button
                      onClick={() => handleNav('course-management')}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === 'course-management'
                          ? 'bg-brand-50 text-brand-700 font-semibold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      Course Catalog
                    </button>
                    <button
                      onClick={() => handleNav('enrolment-management')}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === 'enrolment-management'
                          ? 'bg-brand-50 text-brand-700 font-semibold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      Applicant Reviews
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleNav('research')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    currentPage === 'research'
                      ? 'bg-purple-50 text-purple-700 font-semibold border border-purple-200'
                      : 'text-purple-700 hover:bg-purple-50/70'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <span>UX Case Study</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleNav('home')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === 'home'
                      ? 'bg-brand-50 text-brand-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {t('navHome')}
                </button>
                <button
                  onClick={() => handleNav('courses')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === 'courses'
                      ? 'bg-brand-50 text-brand-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {t('navExploreCourses')}
                </button>
                <button
                  onClick={() => handleNav('research')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    currentPage === 'research'
                      ? 'bg-purple-50 text-purple-700 font-semibold border border-purple-200'
                      : 'text-purple-700 hover:bg-purple-50/70'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <span>UX Research & Case Study</span>
                </button>
                <button
                  onClick={() => handleNav('about')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === 'about'
                      ? 'bg-brand-50 text-brand-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {t('navAbout')}
                </button>
                <button
                  onClick={() => handleNav('contact')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === 'contact'
                      ? 'bg-brand-50 text-brand-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {t('navContact')}
                </button>
              </>
            )}
          </nav>

          {/* Controls: Language, Accessibility, User / Login */}
          <div className="hidden sm:flex items-center gap-2.5">
            {/* Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
                title="Switch Language: English / हिन्दी"
                aria-label="Switch Language"
              >
                <Globe className="w-3.5 h-3.5 text-slate-500" />
                <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
              </button>
            </div>

            {/* Accessibility Menu */}
            <div className="relative">
              <button
                onClick={() => setShowAccessMenu(!showAccessMenu)}
                className={`p-2 rounded-md border transition-colors ${
                  isLowVisionMode
                    ? 'bg-amber-100 border-amber-400 text-amber-900 ring-2 ring-amber-400'
                    : 'border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
                title="Accessibility & Low-Vision Settings"
                aria-label="Accessibility options"
              >
                <Eye className="w-4 h-4" />
              </button>

              {showAccessMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50 animate-in fade-in zoom-in-95">
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Accessibility Modes
                  </div>
                  <label className="flex items-center justify-between text-sm py-1.5 cursor-pointer">
                    <span className="font-medium text-slate-800">Low-Vision Mode</span>
                    <input
                      type="checkbox"
                      checked={isLowVisionMode}
                      onChange={toggleLowVisionMode}
                      className="w-4 h-4 text-brand-600 rounded focus:ring-brand-500"
                    />
                  </label>
                  <div className="mt-2 pt-2 border-t border-slate-100">
                    <div className="text-xs font-medium text-slate-600 mb-1.5">Text Size Scaling</div>
                    <div className="grid grid-cols-3 gap-1">
                      {(['normal', 'large', 'xl'] as const).map(scale => (
                        <button
                          key={scale}
                          onClick={() => setTextScale(scale)}
                          className={`py-1 text-xs font-medium rounded ${
                            textScale === scale
                              ? 'bg-brand-600 text-white font-bold'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {scale === 'normal' ? 'Normal' : scale === 'large' ? 'Large (112%)' : 'XL (125%)'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile or Login/Register */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 hover:border-slate-300 bg-slate-50 transition-colors"
                  aria-label="User Account Menu"
                >
                  <div className="w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-xs">
                    {user.fullName.charAt(0)}
                  </div>
                  <div className="text-left text-xs">
                    <div className="font-semibold text-slate-800 leading-tight truncate max-w-[100px]">
                      {user.fullName.split(' ')[0]}
                    </div>
                    <div className="text-[10px] text-brand-600 font-medium uppercase tracking-wider">
                      {user.role}
                    </div>
                  </div>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl py-1 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900">{user.fullName}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                      <span className={`inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded-full uppercase ${
                        isOwner
                          ? 'bg-purple-100 text-purple-900 ring-1 ring-purple-300'
                          : isCoordinator
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-brand-100 text-brand-800'
                      }`}>
                        {isOwner ? 'Academy Founder / Owner' : isCoordinator ? 'Course Coordinator' : 'Student / Learner'}
                      </span>
                    </div>

                    {isOwner ? (
                      <>
                        <button
                          onClick={() => handleNav('owner-portal')}
                          className="w-full text-left px-4 py-2 text-sm text-purple-700 hover:bg-purple-50 flex items-center gap-2 font-bold"
                        >
                          <span>👑 Owner Master Portal</span>
                        </button>
                        <button
                          onClick={() => handleNav('coordinator-dashboard')}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                        >
                          <BarChart3 className="w-4 h-4 text-brand-600" />
                          <span>Coordinator View</span>
                        </button>
                      </>
                    ) : isCoordinator ? (
                      <>
                        <button
                          onClick={() => handleNav('coordinator-dashboard')}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                        >
                          <BarChart3 className="w-4 h-4 text-brand-600" />
                          <span>Coordinator Dashboard</span>
                        </button>
                        <button
                          onClick={() => handleNav('course-management')}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                        >
                          <BookOpen className="w-4 h-4 text-brand-600" />
                          <span>Course Catalog Manager</span>
                        </button>
                        <button
                          onClick={() => handleNav('enrolment-management')}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                        >
                          <CheckCircle className="w-4 h-4 text-brand-600" />
                          <span>Learner Enrolment Reviews</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleNav('student-dashboard')}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                        >
                          <UserIcon className="w-4 h-4 text-brand-600" />
                          <span>Student Dashboard</span>
                        </button>
                        <button
                          onClick={() => handleNav('student-dashboard', 'saved')}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                        >
                          <Bookmark className="w-4 h-4 text-brand-600" />
                          <span>Saved Courses</span>
                        </button>
                      </>
                    )}

                    <button
                      onClick={() => handleNav('profile')}
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                    >
                      <Sliders className="w-4 h-4 text-slate-500" />
                      <span>Profile & Settings</span>
                    </button>

                    <div className="border-t border-slate-100 my-1"></div>

                    <button
                      onClick={() => {
                        logout();
                        setShowUserMenu(false);
                        handleNav(portalMode === 'admin' ? 'login' : 'home');
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium"
                    >
                      <LogOut className="w-4 h-4 text-rose-600" />
                      <span>{t('signOut')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              portalMode === 'admin' ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleNav('login')}
                    className="px-3.5 py-1.5 text-xs font-bold text-purple-950 bg-purple-100 hover:bg-purple-200 border border-purple-300 rounded-lg transition-colors flex items-center gap-1 shadow-sm"
                  >
                    <span>🔒 Staff Login</span>
                  </button>
                  <a
                    href="http://localhost:5173/"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-brand-600 rounded-lg border border-slate-300 transition-colors"
                  >
                    Student Portal ↗
                  </a>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleNav('login')}
                    className="px-3.5 py-1.5 text-sm font-semibold text-slate-700 hover:text-brand-600 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    {t('navLogin')}
                  </button>
                  <button
                    onClick={() => handleNav('register')}
                    className="px-4 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 active:bg-brand-800 rounded-lg shadow-sm hover:shadow transition-all"
                  >
                    {t('navSignUp')}
                  </button>
                </div>
              )
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="px-2 py-1 text-xs font-semibold rounded border border-slate-300"
            >
              {language === 'en' ? 'हिन्दी' : 'EN'}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-slate-100">
            <button
              onClick={toggleLowVisionMode}
              className={`p-2 rounded text-xs font-medium text-center border ${
                isLowVisionMode ? 'bg-amber-100 border-amber-400 font-bold' : 'border-slate-200'
              }`}
            >
              {isLowVisionMode ? 'Low-Vision Active' : 'Low-Vision Mode'}
            </button>
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="p-2 rounded text-xs font-medium text-center border border-slate-200"
            >
              Language: {language === 'en' ? 'English' : 'हिन्दी'}
            </button>
          </div>

          <div className="flex flex-col space-y-1">
            <button
              onClick={() => handleNav('home')}
              className="text-left px-3 py-2 text-base font-medium rounded-lg text-slate-800 hover:bg-slate-50"
            >
              {t('navHome')}
            </button>
            <button
              onClick={() => handleNav('courses')}
              className="text-left px-3 py-2 text-base font-medium rounded-lg text-slate-800 hover:bg-slate-50"
            >
              {t('navExploreCourses')}
            </button>
            <button
              onClick={() => handleNav('research')}
              className="text-left px-3 py-2 text-base font-semibold rounded-lg text-purple-700 bg-purple-50"
            >
              ✨ UX Research & Usability Case Study
            </button>
            {isOwner && (
              <button
                onClick={() => handleNav('owner-portal')}
                className={`px-3 py-2 rounded-lg text-sm font-black transition-colors flex items-center gap-1.5 ${
                  currentPage === 'owner-portal'
                    ? 'bg-purple-100 text-purple-900 border border-purple-300'
                    : 'text-purple-700 hover:bg-purple-50 font-bold'
                }`}
              >
                <span>👑 Owner Master Portal</span>
              </button>
            )}

            <button
              onClick={() => handleNav('about')}
              className="text-left px-3 py-2 text-base font-medium rounded-lg text-slate-800 hover:bg-slate-50"
            >
              {t('navAbout')}
            </button>
            <button
              onClick={() => handleNav('contact')}
              className="text-left px-3 py-2 text-base font-medium rounded-lg text-slate-800 hover:bg-slate-50"
            >
              {t('navContact')}
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100">
            {user ? (
              <div className="space-y-2">
                <div className="px-3 py-2 bg-slate-50 rounded-lg">
                  <div className="text-sm font-bold text-slate-900">{user.fullName}</div>
                  <div className="text-xs text-brand-600 font-semibold uppercase">{user.role}</div>
                </div>
                {isCoordinator ? (
                  <button
                    onClick={() => handleNav('coordinator-dashboard')}
                    className="w-full text-left px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Coordinator Dashboard
                  </button>
                ) : (
                  <button
                    onClick={() => handleNav('student-dashboard')}
                    className="w-full text-left px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Student Dashboard
                  </button>
                )}
                <button
                  onClick={() => handleNav('profile')}
                  className="w-full text-left px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Profile & Settings
                </button>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                    handleNav('home');
                  }}
                  className="w-full text-left px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  {t('signOut')}
                </button>
              </div>
            ) : (
              portalMode === 'admin' ? (
                <div className="space-y-2">
                  <button
                    onClick={() => handleNav('login')}
                    className="w-full py-2.5 text-center text-sm font-bold rounded-lg bg-purple-900 text-white shadow-sm"
                  >
                    🔒 Staff Sign In
                  </button>
                  <a
                    href="http://localhost:5173/"
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full py-2 text-center text-xs font-semibold rounded-lg border border-slate-300 text-slate-700"
                  >
                    Student Portal (Port 5173) ↗
                  </a>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleNav('login')}
                    className="w-full py-2.5 text-center text-sm font-semibold rounded-lg border border-slate-300 text-slate-800"
                  >
                    {t('navLogin')}
                  </button>
                  <button
                    onClick={() => handleNav('register')}
                    className="w-full py-2.5 text-center text-sm font-semibold rounded-lg bg-brand-600 text-white"
                  >
                    {t('navSignUp')}
                  </button>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
};

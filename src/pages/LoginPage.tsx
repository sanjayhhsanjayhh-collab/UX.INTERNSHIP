import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  AlertCircle,
  BookOpen,
  Users,
} from 'lucide-react';

interface LoginPageProps {
  onNavigate: (page: string, param?: string) => void;
  defaultRole?: 'student' | 'coordinator' | 'owner';
  portalMode?: 'student' | 'admin';
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigate,
  defaultRole,
  portalMode = 'student',
}) => {
  const { login, logout } = useAuth();
  const { t } = useLanguage();

  const isStudentPortal = portalMode === 'student';
  const initialRole = isStudentPortal ? 'student' : defaultRole || 'coordinator';
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const adminPortalUrl = isLocalhost ? 'http://localhost:5174/' : '/?portal=admin';
  const studentPortalUrl = isLocalhost ? 'http://localhost:5173/' : '/';

  const [activeRoleTab, setActiveRoleTab] = useState<'student' | 'coordinator' | 'owner'>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    try {
      setLoading(true);
      const user = await login(
        email,
        password,
        activeRoleTab === 'coordinator' ? 'coordinator' : undefined
      );

      // Strict portal role validation
      if (isStudentPortal) {
        if (user.role === 'coordinator' || user.role === 'owner') {
          logout();
          setError(
            `Access Restricted: You logged in with a ${user.role.toUpperCase()} account. Coordinators and Owners must log in on Website 2 (Management Portal at http://localhost:5174/).`
          );
          return;
        }
        onNavigate('student-dashboard');
      } else {
        // Admin Portal (Port 5174)
        if (user.role === 'student') {
          logout();
          setError(
            'Access Restricted: Student accounts cannot log in to the Management Portal. Students must log in on Website 1 (Student Portal at http://localhost:5173/).'
          );
          return;
        }
        if (user.role === 'owner') {
          onNavigate('owner-portal');
        } else {
          onNavigate('coordinator-dashboard');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-3xl border border-slate-200 shadow-elevation">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center mx-auto shadow-md ${
            isStudentPortal ? 'bg-brand-600' : 'bg-gradient-to-tr from-purple-900 to-brand-700'
          }`}>
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {isStudentPortal ? 'Student & Learner Sign In' : 'Staff & Management Sign In'}
          </h1>
          <p className="text-xs text-slate-500">
            {isStudentPortal
              ? 'Access your enrolled courses, certificates & learning roadmap'
              : 'Restricted to Course Coordinators & Academy Founders'}
          </p>
          {!isStudentPortal && (
            <span className="inline-block px-2.5 py-0.5 text-[10px] font-black tracking-wider uppercase rounded-full bg-purple-100 text-purple-900 border border-purple-300">
              🔒 Management Portal (:5174)
            </span>
          )}
        </div>

        {/* Role Toggle Tabs - STRICTLY ISOLATED PER PORTAL */}
        {!isStudentPortal ? (
          // Admin portal shows ONLY Coordinator & Owner tabs
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-center">
            <button
              type="button"
              onClick={() => {
                setActiveRoleTab('coordinator');
                setError(null);
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                activeRoleTab === 'coordinator'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Course Coordinator
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveRoleTab('owner');
                setError(null);
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                activeRoleTab === 'owner'
                  ? 'bg-purple-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              👑 Academy Owner
            </button>
          </div>
        ) : (
          // Student portal has NO admin tabs at all
          <div className="p-2.5 bg-brand-50 border border-brand-200 rounded-xl text-center">
            <p className="text-xs font-bold text-brand-800">
              🎓 SkillBridge Learner Portal (:5173)
            </p>
            <p className="text-[11px] text-brand-700 mt-0.5">
              Enrol in live cohorts, track applications & manage study materials
            </p>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  isStudentPortal
                    ? 'your.email@example.com'
                    : activeRoleTab === 'owner'
                    ? 'owner@youracademy.com'
                    : 'coordinator@youracademy.com'
                }
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-[11px] font-semibold text-brand-600 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 ${
              isStudentPortal
                ? 'bg-brand-600 hover:bg-brand-700 active:bg-brand-800'
                : activeRoleTab === 'owner'
                ? 'bg-purple-900 hover:bg-purple-950 text-white'
                : 'bg-amber-700 hover:bg-amber-800 text-white'
            }`}
          >
            <span>
              {loading
                ? 'Authenticating...'
                : isStudentPortal
                ? 'Log In to Learner Portal'
                : `Log In as ${activeRoleTab === 'owner' ? 'Academy Owner' : 'Course Coordinator'}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Action Link & Cross-Portal Direction */}
        {isStudentPortal ? (
          <div className="pt-4 border-t border-slate-100 text-center space-y-3">
            <div className="text-xs text-slate-500">
              New learner?{' '}
              <button
                onClick={() => onNavigate('register')}
                className="font-bold text-brand-600 hover:underline"
              >
                Create a Student Account
              </button>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <p className="text-[11px] text-slate-600">
                Are you a Course Coordinator or Academy Owner?
              </p>
              <a
                href={adminPortalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 hover:text-purple-900 mt-0.5"
              >
                <span>Go to Owner & Coordinator Portal ↗</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="pt-4 border-t border-slate-100 text-center space-y-3">
            <div className="p-3.5 bg-purple-50 border border-purple-200 rounded-2xl text-center space-y-1.5">
              <span className="text-xs font-bold text-purple-900 block flex items-center justify-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                First-Time Setup or Customize Owner?
              </span>
              <p className="text-[11px] text-purple-700">
                Set up your own Academy Founder / Owner credentials & organization name
              </p>
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="inline-block mt-1 px-4 py-2 rounded-xl bg-purple-900 hover:bg-purple-950 text-white text-xs font-bold shadow-sm transition-all"
              >
                👑 Set Up Your Owner Account ↗
              </button>
            </div>

            <div className="text-xs text-slate-500">
              Need coordinator access?{' '}
              <button
                onClick={() => onNavigate('register')}
                className="font-bold text-purple-700 hover:underline"
              >
                Register as Coordinator with Passcode
              </button>
            </div>
            <div className="p-3 rounded-xl bg-brand-50 border border-brand-200 text-center">
              <p className="text-[11px] text-brand-900 font-semibold">
                Looking for student courses or your learner dashboard?
              </p>
              <a
                href={studentPortalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 hover:text-brand-900 mt-0.5"
              >
                <span>Go to Student Portal ↗</span>
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Forgot Password Modal Helper */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Password Assistance</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              If you have forgotten your password or need an account credential reset:
              <br /><br />
              • <strong>Students / Learners</strong>: Contact the SkillBridge admissions desk or your course coordinator at <span className="font-semibold text-brand-600">admissions@skillbridge.in</span>.
              <br /><br />
              • <strong>Coordinators & Staff</strong>: The Academy Founder / Owner can instantly reset your password directly from the Owner Management Console.
              <br /><br />
              • You can also update your password anytime under <strong>Profile & Settings</strong> after signing in.
            </p>
            <button
              onClick={() => setShowForgotModal(false)}
              className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

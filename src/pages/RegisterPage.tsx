import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  BookOpen,
  Crown,
  Building,
  Key,
} from 'lucide-react';

interface RegisterPageProps {
  onNavigate: (page: string, param?: string) => void;
  portalMode?: 'student' | 'admin';
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onNavigate,
  portalMode = 'student',
}) => {
  const { register, setupOwnerCredentials } = useAuth();
  const { t } = useLanguage();

  const isStudentPortal = portalMode === 'student';
  const [adminRoleTab, setAdminRoleTab] = useState<'owner' | 'coordinator'>('owner');
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const adminPortalUrl = isLocalhost ? 'http://localhost:5174/' : '/?portal=admin';
  const studentPortalUrl = isLocalhost ? 'http://localhost:5173/' : '/';

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [coordinatorSecretKey, setCoordinatorSecretKey] = useState('');
  const [ownerSecretKey, setOwnerSecretKey] = useState('');
  const [wipeDemoData, setWipeDemoData] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim() || !password) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters in length.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    try {
      setLoading(true);

      if (isStudentPortal) {
        // Student Registration
        const user = await register({
          fullName,
          email,
          phone,
          password,
          role: 'student',
        });
        onNavigate('student-dashboard');
      } else if (adminRoleTab === 'owner') {
        // Platform Owner Setup (Client sets their own credentials)
        const user = await setupOwnerCredentials({
          fullName,
          email,
          phone,
          password,
          organization: organization.trim() || 'Upskilling Academy',
          coordinatorSecretKey: coordinatorSecretKey.trim() || undefined,
          wipeDemoData,
        });
        onNavigate('owner-portal');
      } else {
        // Coordinator Registration
        if (!ownerSecretKey.trim()) {
          setError('Academy Owner Passcode required to register as Course Coordinator.');
          setLoading(false);
          return;
        }

        const user = await register({
          fullName,
          email,
          phone,
          password,
          role: 'coordinator',
          ownerSecretKey: ownerSecretKey.trim(),
        });
        onNavigate('coordinator-dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-3xl border border-slate-200 shadow-elevation">
        <div className="text-center space-y-2">
          <div className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center mx-auto shadow-md ${
            isStudentPortal ? 'bg-brand-600' : 'bg-gradient-to-tr from-purple-900 to-amber-700'
          }`}>
            {isStudentPortal ? <BookOpen className="w-6 h-6" /> : <Crown className="w-6 h-6 text-amber-300" />}
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {isStudentPortal
              ? 'Create Student Account'
              : adminRoleTab === 'owner'
              ? 'Set Up Owner Credentials'
              : 'Course Coordinator Registration'}
          </h1>
          <p className="text-xs text-slate-500">
            {isStudentPortal
              ? 'Join the Premier Upskilling Community & Enrol in Batches'
              : adminRoleTab === 'owner'
              ? 'Initialize your Academy Founder & Master Administrator account'
              : 'Join as a Faculty Member with your Owner Passcode'}
          </p>
          {!isStudentPortal && (
            <span className="inline-block px-2.5 py-0.5 text-[10px] font-black tracking-wider uppercase rounded-full bg-purple-100 text-purple-900 border border-purple-300">
              🔒 Management Portal (:5174)
            </span>
          )}
        </div>

        {/* Admin Portal Tab Switcher: Owner Setup vs Coordinator */}
        {!isStudentPortal ? (
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-center">
            <button
              type="button"
              onClick={() => {
                setAdminRoleTab('owner');
                setError(null);
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                adminRoleTab === 'owner'
                  ? 'bg-purple-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>👑 Set Up Owner</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAdminRoleTab('coordinator');
                setError(null);
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                adminRoleTab === 'coordinator'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Faculty Coordinator</span>
            </button>
          </div>
        ) : (
          <div className="p-2.5 bg-brand-50 border border-brand-200 rounded-xl text-center">
            <p className="text-xs font-bold text-brand-800">
              🎓 Student Registration
            </p>
            <p className="text-[11px] text-brand-700 mt-0.5">
              Create your account to enrol, track applications, and access course resources
            </p>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Owner Setup specific fields */}
          {!isStudentPortal && adminRoleTab === 'owner' && (
            <>
              <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-xs text-purple-900 space-y-1">
                <span className="font-bold flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5 text-purple-700" />
                  Configure Your Own Platform Owner Credentials
                </span>
                <p className="text-[11px] text-purple-700 leading-relaxed">
                  Enter your own name, email, and password. You will have full executive control over courses, enrolments, coordinators, and password resets.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Academy / Organization Name
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="e.g. Apex Tech Academy"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Coordinator Invitation Passcode (Set by You)
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={coordinatorSecretKey}
                    onChange={(e) => setCoordinatorSecretKey(e.target.value)}
                    placeholder="e.g. MY-ACADEMY-PASS-2026"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Coordinators will need this code to register on the staff portal.
                </p>
              </div>
            </>
          )}

          {/* Coordinator Passcode field for Coordinator registration */}
          {!isStudentPortal && adminRoleTab === 'coordinator' && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse" />
                <span>Academy Owner Authorization Passcode Required</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Enter the secret passcode set by your Academy Owner to authorize coordinator registration.
              </p>
              <div>
                <input
                  type="password"
                  required
                  value={ownerSecretKey}
                  onChange={(e) => setOwnerSecretKey(e.target.value)}
                  placeholder="Enter Owner Authorization Passcode"
                  className="w-full px-3 py-2 rounded-lg border border-amber-300 text-xs font-bold text-amber-950 bg-white focus:ring-1 focus:ring-amber-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Full Legal Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={isStudentPortal ? 'e.g. Rahul Varma' : 'Your Full Name'}
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isStudentPortal ? 'Email Address *' : 'Work / Personal Email Address *'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@yourdomain.com"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Mobile Phone
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password (minimum 6 characters) *
            </label>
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

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Confirm Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Clean Slate Option for Owner */}
          {!isStudentPortal && adminRoleTab === 'owner' && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={wipeDemoData}
                  onChange={(e) => setWipeDemoData(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-purple-700 rounded border-slate-300 focus:ring-purple-500"
                />
                <span className="text-[11px] text-slate-700 leading-relaxed">
                  <strong>Clean Slate Production Mode:</strong> Clear sample/demo students and enrolments so you start with a 100% fresh, blank database.
                </span>
              </label>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 ${
              isStudentPortal
                ? 'bg-brand-600 hover:bg-brand-700 active:bg-brand-800'
                : adminRoleTab === 'owner'
                ? 'bg-purple-900 hover:bg-purple-950 text-white'
                : 'bg-amber-700 hover:bg-amber-800 text-white'
            }`}
          >
            <span>
              {loading
                ? 'Configuring...'
                : isStudentPortal
                ? 'Complete Student Registration'
                : adminRoleTab === 'owner'
                ? 'Initialize & Save Owner Credentials'
                : 'Provision Coordinator Account'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center space-y-2">
          <div className="text-xs text-slate-500">
            Already have credentials?{' '}
            <button
              onClick={() => onNavigate('login')}
              className="font-bold text-brand-600 hover:underline"
            >
              Log In Here
            </button>
          </div>

          {isStudentPortal ? (
            <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-50">
              Academy Staff or Founder?{' '}
              <a
                href={adminPortalUrl}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-purple-700 hover:underline"
              >
                Staff Portal ↗
              </a>
            </div>
          ) : (
            <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-50">
              Looking for Student Courses?{' '}
              <a
                href={studentPortalUrl}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-brand-600 hover:underline"
              >
                Student Portal ↗
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

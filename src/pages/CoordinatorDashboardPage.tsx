import React, { useState, useEffect } from 'react';
import { CoordinatorStats, Enrolment } from '../types';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  BookOpen,
  Users,
  CheckCircle,
  Clock,
  XCircle,
  IndianRupee,
  TrendingUp,
  BarChart3,
  ArrowRight,
  ShieldAlert,
  AlertCircle,
  Layers,
  Sparkles,
} from 'lucide-react';

interface CoordinatorDashboardPageProps {
  onNavigate: (page: string, param?: string) => void;
}

export const CoordinatorDashboardPage: React.FC<CoordinatorDashboardPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<CoordinatorStats | null>(null);
  const [coordinators, setCoordinators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'analytics' | 'staff'>('analytics');

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statsData, staffData] = await Promise.all([
        api.getCoordinatorStats(),
        api.getCoordinators(),
      ]);
      setStats(statsData);
      setCoordinators(staffData.coordinators || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load coordinator statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'coordinator' || user?.role === 'owner') {
      fetchStats();
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleRoleChange = async (userId: string, newRole: 'student' | 'coordinator') => {
    if (!window.confirm(`Are you sure you want to change this staff member's role to ${newRole.toUpperCase()}?`)) return;
    try {
      await api.changeUserRole(userId, newRole);
      alert(`Role successfully changed to ${newRole.toUpperCase()}`);
      await fetchStats();
    } catch (err: any) {
      alert(err.message || 'Failed to change role');
    }
  };

  if (user?.role !== 'coordinator' && user?.role !== 'owner') {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900 mb-1">Staff Authentication Required</h2>
        <p className="text-xs text-slate-600 mb-4 leading-relaxed">
          This dashboard requires Course Coordinator or Academy Founder privileges. Please log in with a staff account to access.
        </p>
        <button
          onClick={() => onNavigate('login')}
          className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-bold text-xs rounded-xl shadow-md transition-all"
        >
          Sign In to Staff Portal
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-600">Loading coordinator metrics & analytics...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="max-w-md mx-auto py-16 text-center">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-2" />
        <p className="text-sm text-slate-700">{error || 'Could not fetch stats'}</p>
      </div>
    );
  }

  const { overview, categoryBreakdown, recentEnrolments } = stats;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30 mb-2">
            <span>Academic Coordination Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            Welcome back, {user?.fullName}
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            SkillBridge Bangalore Upskilling Academy | Live Cohort Management
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigate('course-management')}
            className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" />
            <span>Manage Courses</span>
          </button>
          <button
            onClick={() => onNavigate('enrolment-management')}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black shadow-sm transition-all flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Review Applications ({overview.pendingEnrolments})</span>
          </button>
        </div>
      </div>

      {/* Coordinator Tabs */}
      <div className="flex border-b border-slate-200 gap-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-3 border-b-2 rounded-t-xl transition-colors ${
            activeTab === 'analytics'
              ? 'border-brand-600 text-brand-700 bg-brand-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Cohort Analytics & KPIs
        </button>
        <button
          onClick={() => setActiveTab('staff')}
          className={`px-4 py-3 border-b-2 rounded-t-xl transition-colors flex items-center gap-1.5 ${
            activeTab === 'staff'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Academy Staff & Coordinators ({coordinators.length})</span>
        </button>
      </div>

      {activeTab === 'staff' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Academy Owner & Coordinator Control Panel</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage who has permission to approve learners, publish syllabi, and set course fees.
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 font-semibold">
              Faculty & Coordination Directory
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Coordinator Name</th>
                  <th className="px-6 py-3">Email Address</th>
                  <th className="px-6 py-3">Role Status</th>
                  <th className="px-6 py-3">Created Date</th>
                  <th className="px-6 py-3 text-right">Owner Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coordinators.map((c: any) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{c.fullName}</div>
                      <div className="text-[10px] text-slate-400">{c.city || 'Bengaluru'}</div>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-700">{c.email}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 uppercase">
                        Course Coordinator
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(c.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {c.email !== user?.email ? (
                        <button
                          onClick={() => handleRoleChange(c.id, 'student')}
                          className="px-3 py-1 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors"
                        >
                          Revoke / Demote
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">Current Session</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <>
          {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Courses */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Programs
            </span>
            <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">{overview.totalCourses}</div>
          <p className="text-[11px] text-emerald-600 font-semibold">
            {overview.publishedCourses} published & active
          </p>
        </div>

        {/* Total Learners */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Registered Learners
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">{overview.totalLearners}</div>
          <p className="text-[11px] text-slate-500 font-medium">
            Bangalore tech ecosystem
          </p>
        </div>

        {/* Total Enrolments */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Enrolments
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">{overview.totalEnrolments}</div>
          <p className="text-[11px] text-brand-600 font-medium">
            {overview.approvedEnrolments} confirmed seats
          </p>
        </div>

        {/* Pending Enrolment Review Action Needed */}
        <div className="bg-white p-6 rounded-2xl border border-amber-300 shadow-sm space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">
              Pending Review
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-amber-900">{overview.pendingEnrolments}</div>
          <p className="text-[11px] text-amber-700 font-bold">
            Action required by coordinator
          </p>
        </div>
      </div>

      {/* Secondary Performance Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Category Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-brand-600" />
            <span>Curriculum Domain Breakdown</span>
          </h2>

          <div className="space-y-3">
            {categoryBreakdown.map((cat, i) => {
              const max = Math.max(...categoryBreakdown.map(c => c.count), 1);
              const percentage = Math.round((cat.count / max) * 100);
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>{cat.name}</span>
                    <span>{cat.count} courses</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-600 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Applications Feed */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>Recent Enrolment Submissions</span>
            </h2>
            <button
              onClick={() => onNavigate('enrolment-management')}
              className="text-xs font-bold text-brand-600 hover:underline"
            >
              View All Enrolments
            </button>
          </div>

          <div className="space-y-3">
            {recentEnrolments.map((enr) => (
              <div
                key={enr.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{enr.studentName}</div>
                  <div className="text-slate-500 text-[11px] truncate max-w-xs">{enr.courseTitle}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    ID: {enr.id} • {enr.city}
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      enr.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : enr.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {enr.status.toUpperCase()}
                  </span>

                  <button
                    onClick={() => onNavigate('enrolment-management', enr.id)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 font-bold hover:bg-slate-100 text-slate-700"
                  >
                    Review
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

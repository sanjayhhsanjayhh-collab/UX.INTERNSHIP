import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Modal } from '../components/common/Modal';
import {
  Crown,
  Key,
  Users,
  Shield,
  Activity,
  UserCheck,
  Lock,
  Plus,
  Search,
  CheckCircle,
  AlertCircle,
  Clock,
  BookOpen,
  IndianRupee,
  RefreshCw,
  LogOut,
  Edit,
  Download,
  Settings,
  Building,
  Trash2,
} from 'lucide-react';

interface OwnerPortalPageProps {
  onNavigate: (page: string, param?: string) => void;
}

export const OwnerPortalPage: React.FC<OwnerPortalPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [overview, setOverview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'activity' | 'users' | 'add-coordinator' | 'settings'>('activity');

  // Search & filter for users
  const [searchUser, setSearchUser] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'coordinator' | 'student'>('all');

  // Set Password Modal State
  const [selectedUserForPassword, setSelectedUserForPassword] = useState<any>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [passwordUpdating, setPasswordUpdating] = useState(false);

  // Add Coordinator State
  const [coordName, setCoordName] = useState('');
  const [coordEmail, setCoordEmail] = useState('');
  const [coordPhone, setCoordPhone] = useState('+91 98450 ');
  const [coordPassword, setCoordPassword] = useState('');
  const [coordCity, setCoordCity] = useState('Bengaluru (Indiranagar)');
  const [coordBio, setCoordBio] = useState('Senior Program Coordinator appointed by Academy Founder.');
  const [creatingCoord, setCreatingCoord] = useState(false);

  // Settings & Credentials State
  const [academyName, setAcademyName] = useState('');
  const [coordinatorPasscode, setCoordinatorPasscode] = useState('');
  const [ownerNameInput, setOwnerNameInput] = useState('');
  const [ownerEmailInput, setOwnerEmailInput] = useState('');
  const [ownerPhoneInput, setOwnerPhoneInput] = useState('');
  const [ownerNewPassword, setOwnerNewPassword] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [clearingSlate, setClearingSlate] = useState(false);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      setError(null);
      const [data, statusData] = await Promise.all([
        api.getOwnerOverview(),
        api.getSetupStatus(),
      ]);
      setOverview(data);
      if (statusData) {
        setAcademyName(statusData.academyName || '');
        setCoordinatorPasscode(statusData.coordinatorPasscode || '');
        setOwnerNameInput(statusData.ownerName || user?.fullName || '');
        setOwnerEmailInput(statusData.ownerEmail || user?.email || '');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load owner overview');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'owner') {
      fetchOverview();
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleSetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForPassword || !newPasswordInput) return;

    if (newPasswordInput.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }

    try {
      setPasswordUpdating(true);
      const res = await api.ownerSetPassword(selectedUserForPassword.id, newPasswordInput);
      alert(res.message || 'Password successfully updated!');
      setSelectedUserForPassword(null);
      setNewPasswordInput('');
      await fetchOverview();
    } catch (err: any) {
      alert(err.message || 'Failed to set password');
    } finally {
      setPasswordUpdating(false);
    }
  };

  const handleCreateCoordinatorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreatingCoord(true);
      const res = await api.ownerCreateCoordinator({
        fullName: coordName,
        email: coordEmail,
        phone: coordPhone,
        password: coordPassword,
        city: coordCity,
        bio: coordBio,
      });
      alert(res.message || 'Coordinator created successfully!');
      setCoordName('');
      setCoordEmail('');
      setCoordPassword('');
      setActiveTab('users');
      await fetchOverview();
    } catch (err: any) {
      alert(err.message || 'Failed to create coordinator');
    } finally {
      setCreatingCoord(false);
    }
  };

  const handleToggleRole = async (targetUser: any) => {
    const nextRole = targetUser.role === 'coordinator' ? 'student' : 'coordinator';
    if (!window.confirm(`Change ${targetUser.fullName}'s role from ${targetUser.role} to ${nextRole.toUpperCase()}?`)) return;

    try {
      await api.changeUserRole(targetUser.id, nextRole);
      alert(`Role successfully changed to ${nextRole.toUpperCase()}`);
      await fetchOverview();
    } catch (err: any) {
      alert(err.message || 'Failed to change role');
    }
  };

  const handleExportBackup = async () => {
    try {
      const backupData = await api.ownerExportBackup();
      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `skillbridge_system_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(err.message || 'Failed to export backup');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      const res = await api.ownerUpdateSettings({
        academyName,
        coordinatorSecretKey: coordinatorPasscode,
        ownerName: ownerNameInput,
        ownerEmail: ownerEmailInput,
        ownerPhone: ownerPhoneInput,
        ownerPassword: ownerNewPassword || undefined,
      });
      alert(res.message || 'Settings & credentials successfully updated!');
      setOwnerNewPassword('');
      await fetchOverview();
    } catch (err: any) {
      alert(err.message || 'Failed to update settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCleanSlate = async () => {
    if (!window.confirm('Clear all sample/mock students and application records so you can start with a 100% clean production database? (Your courses and Owner account will be safely kept). Proceed?')) {
      return;
    }
    try {
      setClearingSlate(true);
      const res = await api.ownerCleanSlate(true);
      alert(res.message || 'Clean Slate complete! All demo data cleared.');
      await fetchOverview();
    } catch (err: any) {
      alert(err.message || 'Failed to clean slate');
    } finally {
      setClearingSlate(false);
    }
  };

  if (user?.role !== 'owner') {
    return (
      <div className="max-w-md mx-auto py-20 text-center">
        <Crown className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-900 mb-2">Academy Owner Master Portal</h2>
        <p className="text-xs text-slate-600 mb-6 leading-relaxed">
          This portal is reserved for the platform owner/founder to oversee all platform activity, coordinators, and master password management.
        </p>
        <button
          onClick={() => onNavigate('login')}
          className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-sm transition-all"
        >
          Sign In as Academy Owner
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-600">Loading Academy Owner Master Dashboard...</p>
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="max-w-md mx-auto py-16 text-center">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-2" />
        <p className="text-sm text-slate-700">{error || 'Could not fetch owner data'}</p>
      </div>
    );
  }

  const { kpis, activityStream, users, enrolments } = overview;

  const filteredUsers = users.filter((u: any) => {
    const matchesSearch =
      u.fullName.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.email.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.id.toLowerCase().includes(searchUser.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Executive Owner Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-purple-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-purple-800/40">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30">
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span>Academy Founder & Owner Master Control Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            Welcome, {user?.fullName} (Owner)
          </h1>
          <p className="text-xs text-purple-200">
            Master oversight for SkillBridge Bengaluru | Full control over Coordinators, Learners & System Passwords
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setActiveTab('add-coordinator')}
            className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl text-xs font-black shadow-md transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Provision New Coordinator</span>
          </button>
          <button
            onClick={fetchOverview}
            className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold border border-white/20 transition-all flex items-center gap-1.5"
            title="Refresh All Activity"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleExportBackup}
            className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-amber-200 hover:text-amber-100 rounded-xl text-xs font-semibold border border-amber-400/30 transition-all flex items-center gap-1.5"
            title="Export Offline JSON Database Backup"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON Backup</span>
          </button>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1.5">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Gross Tuition Revenue</div>
          <div className="text-2xl font-black text-slate-900">₹{kpis.totalRevenue.toLocaleString('en-IN')}</div>
          <div className="text-[10px] text-emerald-600 font-bold">{kpis.approvedEnrolments} verified enrolments</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1.5">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Appointed Coordinators</div>
          <div className="text-2xl font-black text-amber-700">{kpis.totalCoordinators} Staff</div>
          <div className="text-[10px] text-slate-500">Under owner supervision</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1.5">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Registered Learners</div>
          <div className="text-2xl font-black text-brand-700">{kpis.totalStudents} Users</div>
          <div className="text-[10px] text-slate-500">Bangalore tech ecosystem</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1.5">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Active Cohorts</div>
          <div className="text-2xl font-black text-purple-700">{kpis.totalCourses} Programs</div>
          <div className="text-[10px] text-purple-600 font-medium">{kpis.publishedCourses} published live</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1.5">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Pending Applications</div>
          <div className="text-2xl font-black text-rose-700">{kpis.pendingEnrolments} In Queue</div>
          <div className="text-[10px] text-rose-600 font-medium">Awaiting coordinator review</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('activity')}
          className={`px-4 py-3 border-b-2 rounded-t-xl transition-colors flex items-center gap-2 ${
            activeTab === 'activity'
              ? 'border-purple-600 text-purple-700 bg-purple-50/70'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>All Platform Activity Stream</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-3 border-b-2 rounded-t-xl transition-colors flex items-center gap-2 ${
            activeTab === 'users'
              ? 'border-purple-600 text-purple-700 bg-purple-50/70'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Key className="w-4 h-4" />
          <span>User Directory & Password Management ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('add-coordinator')}
          className={`px-4 py-3 border-b-2 rounded-t-xl transition-colors flex items-center gap-2 ${
            activeTab === 'add-coordinator'
              ? 'border-amber-600 text-amber-700 bg-amber-50/70'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Provision New Coordinator</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-3 border-b-2 rounded-t-xl transition-colors flex items-center gap-2 ${
            activeTab === 'settings'
              ? 'border-purple-600 text-purple-700 bg-purple-50/70'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>⚙️ Academy & Owner Credentials</span>
        </button>
      </div>

      {/* Tab Panels */}

      {/* ================= TAB 1: ALL ACTIVITY STREAM ================= */}
      {activeTab === 'activity' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">Live Academy Event Stream</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time chronological log of learner enrolments, cohort publications, and coordinator decisions.
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-400">
              {activityStream.length} events logged
            </span>
          </div>

          <div className="space-y-3">
            {activityStream.map((act: any) => (
              <div
                key={act.id}
                className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-slate-50 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{act.title}</span>
                    <span className="text-[10px] font-semibold text-slate-500">by {act.actor}</span>
                  </div>
                  <p className="text-slate-600 text-[11px]">{act.description}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto text-slate-400 text-[11px]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{new Date(act.timestamp).toLocaleString('en-IN')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 2: USER DIRECTORY & PASSWORD MANAGER ================= */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">Master User & Password Management</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                As Owner, you can view credentials, reset/set passwords for any user, and manage role assignments.
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchUser}
                  onChange={(e) => setSearchUser(e.target.value)}
                  placeholder="Search user name or email..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-300"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                className="py-1.5 px-3 rounded-lg border border-slate-300 text-xs font-semibold bg-slate-50"
              >
                <option value="all">All Roles ({users.length})</option>
                <option value="coordinator">Coordinators ({users.filter((u: any) => u.role === 'coordinator').length})</option>
                <option value="student">Students ({users.filter((u: any) => u.role === 'student').length})</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">User Identity</th>
                  <th className="px-6 py-3.5">Email & Phone</th>
                  <th className="px-6 py-3.5">Assigned Role</th>
                  <th className="px-6 py-3.5">Registered</th>
                  <th className="px-6 py-3.5 text-right">Owner Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u: any) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{u.fullName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">ID: {u.id}</div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="text-slate-800 font-medium">{u.email}</div>
                      <div className="text-[10px] text-slate-400">{u.phone || 'No phone'} • {u.city || 'Bengaluru'}</div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          u.role === 'owner'
                            ? 'bg-purple-100 text-purple-900 ring-1 ring-purple-300'
                            : u.role === 'coordinator'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-brand-100 text-brand-800'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString('en-IN')}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Set Password Button */}
                        <button
                          onClick={() => {
                            setSelectedUserForPassword(u);
                            setNewPasswordInput('');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] flex items-center gap-1 transition-colors"
                          title="Directly reset or set a new password for this user"
                        >
                          <Key className="w-3.5 h-3.5 text-brand-600" />
                          <span>Set Password</span>
                        </button>

                        {/* Toggle Role (if not Owner) */}
                        {u.role !== 'owner' && (
                          <button
                            onClick={() => handleToggleRole(u)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-[11px] transition-colors"
                          >
                            {u.role === 'coordinator' ? 'Demote to Student' : 'Promote to Coordinator'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 3: PROVISION NEW COORDINATOR ================= */}
      {activeTab === 'add-coordinator' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Shield className="w-5 h-5 text-amber-500" />
              <span>Directly Provision Course Coordinator Account</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              As Academy Owner, create coordinator credentials directly without requiring public registration.
            </p>
          </div>

          <form onSubmit={handleCreateCoordinatorSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Coordinator Full Name *</label>
              <input
                type="text"
                required
                value={coordName}
                onChange={(e) => setCoordName(e.target.value)}
                placeholder="e.g. Meenakshi Sundaram"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Official Academy Email *</label>
              <input
                type="email"
                required
                value={coordEmail}
                onChange={(e) => setCoordEmail(e.target.value)}
                placeholder="meenakshi@skillbridge.in"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Assigned Password *</label>
                <input
                  type="password"
                  required
                  value={coordPassword}
                  onChange={(e) => setCoordPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={coordPhone}
                  onChange={(e) => setCoordPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Academic Role Description</label>
              <textarea
                rows={2}
                value={coordBio}
                onChange={(e) => setCoordBio(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('users')}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creatingCoord}
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-black shadow-md transition-all"
              >
                {creatingCoord ? 'Provisioning...' : 'Provision Coordinator'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= TAB 4: ACADEMY & OWNER SETTINGS ================= */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">Platform & Owner Credentials Settings</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update your Academy branding, coordinator passcode, and your personal login credentials.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-6 max-w-2xl">
              {/* Academy Branding Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
                  <Building className="w-4 h-4 text-purple-700" />
                  <span>Academy Institutional Branding</span>
                </h3>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Academy / Institute Name
                  </label>
                  <input
                    type="text"
                    required
                    value={academyName}
                    onChange={(e) => setAcademyName(e.target.value)}
                    placeholder="e.g. Apex Tech Academy"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 focus:border-purple-600 focus:ring-1 focus:ring-purple-600"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Displayed across portal headers, admission letters, and certificates.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Faculty Coordinator Invitation Secret Passcode
                  </label>
                  <input
                    type="text"
                    required
                    value={coordinatorPasscode}
                    onChange={(e) => setCoordinatorPasscode(e.target.value)}
                    placeholder="e.g. MY-ACADEMY-PASS-2026"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold text-purple-950 focus:border-purple-600 focus:ring-1 focus:ring-purple-600"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Faculty members must enter this secret key when registering as coordinators on the staff portal.
                  </p>
                </div>
              </div>

              {/* Owner Personal Credentials Section */}
              <div className="space-y-4 pt-6 border-t border-slate-200">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-amber-500" />
                  <span>Owner Account Login Credentials</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Owner Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={ownerNameInput}
                      onChange={(e) => setOwnerNameInput(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Owner Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={ownerEmailInput}
                      onChange={(e) => setOwnerEmailInput(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mobile Phone
                    </label>
                    <input
                      type="tel"
                      value={ownerPhoneInput}
                      onChange={(e) => setOwnerPhoneInput(e.target.value)}
                      placeholder="+91 98450 00000"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Update Owner Password (optional)
                    </label>
                    <input
                      type="password"
                      value={ownerNewPassword}
                      onChange={(e) => setOwnerNewPassword(e.target.value)}
                      placeholder="Leave blank to keep unchanged"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-6 py-2.5 bg-purple-900 hover:bg-purple-950 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>{savingSettings ? 'Saving...' : 'Save Settings & Credentials'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Clean Slate Production Card */}
          <div className="bg-rose-50/50 rounded-2xl border border-rose-200 p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2 text-rose-900 font-bold text-sm">
              <Trash2 className="w-4 h-4 text-rose-600" />
              <span>Production Clean Slate (Wipe Sample Enrolments)</span>
            </div>
            <p className="text-xs text-rose-700 leading-relaxed max-w-2xl">
              When you are ready to deliver this website to your client or launch for real students, click below to wipe all mock demo student accounts, test applications, and sample enrolments. Your courses and your Owner account will be safely preserved.
            </p>
            <div>
              <button
                type="button"
                onClick={handleCleanSlate}
                disabled={clearingSlate}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
              >
                {clearingSlate ? 'Clearing...' : 'Clear Sample Enrolments (Clean Slate)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: OWNER SET PASSWORD ================= */}
      {selectedUserForPassword && (
        <Modal
          isOpen={Boolean(selectedUserForPassword)}
          onClose={() => setSelectedUserForPassword(null)}
          title={`Set Master Password: ${selectedUserForPassword.fullName}`}
          maxWidth="md"
        >
          <form onSubmit={handleSetPasswordSubmit} className="space-y-4">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <div>User: <strong>{selectedUserForPassword.fullName}</strong></div>
              <div>Email: <strong>{selectedUserForPassword.email}</strong></div>
              <div>Current Role: <strong className="uppercase">{selectedUserForPassword.role}</strong></div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Enter New Password (minimum 6 characters) *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="e.g. NewPassword123!"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 font-mono font-bold"
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                The user will immediately be able to log in with this new password.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedUserForPassword(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={passwordUpdating}
                className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-bold shadow-sm"
              >
                {passwordUpdating ? 'Updating...' : 'Set Password'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

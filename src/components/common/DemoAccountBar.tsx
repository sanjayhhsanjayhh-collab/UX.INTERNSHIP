import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Sparkles, Users, RefreshCw, X, ShieldCheck } from 'lucide-react';

interface DemoAccountBarProps {
  onNotify?: (msg: string) => void;
  onOpenDiagnostics?: () => void;
  portalMode?: 'student' | 'admin';
  onSwitchPortal?: (mode: 'student' | 'admin') => void;
  onNavigate?: (page: string, param?: string) => void;
}

export const DemoAccountBar: React.FC<DemoAccountBarProps> = ({
  onNotify,
  onOpenDiagnostics,
  portalMode = 'student',
  onSwitchPortal,
  onNavigate,
}) => {
  const { user, demoLogin } = useAuth();
  const [isResetting, setIsResetting] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleSwitch = async (role: string, email?: string) => {
    try {
      const u = await demoLogin(role, email);
      if (onNotify) onNotify(`Switched to ${u.role.toUpperCase()}: ${u.fullName} (${u.department || 'Active'})`);
      if (onNavigate) {
        if (u.role === 'owner') {
          onNavigate('owner-portal');
        } else if (u.role === 'coordinator') {
          onNavigate('coordinator-dashboard');
        } else {
          onNavigate('student-dashboard');
        }
      }
    } catch (err: any) {
      alert(err.message || 'Demo switch failed');
    }
  };

  const handleResetData = async () => {
    if (!window.confirm('Reset sample courses, enrolments, and demo data to original seed state?')) return;
    try {
      setIsResetting(true);
      await api.resetDemoData();
      if (onNotify) onNotify('Sample database reset to original demo state successfully!');
      window.location.reload();
    } catch (err: any) {
      alert(err.message || 'Reset failed');
    } finally {
      setIsResetting(false);
    }
  };

  const isCurrentPortAdmin = window.location.port === '5174';

  const openOppositeWebsite = (targetMode: 'student' | 'admin') => {
    const targetPort = targetMode === 'admin' ? 5174 : 5173;
    const targetUrl = `http://${window.location.hostname}:${targetPort}/`;
    window.open(targetUrl, '_blank');
  };

  if (collapsed) {
    return (
      <div className="bg-brand-900 text-white text-xs px-3 py-1 flex items-center justify-between">
        <span className="flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-brand-300" />
          SkillBridge {portalMode === 'admin' ? 'Admin & Owner Portal (:5174)' : 'Learner Portal (:5173)'}
        </span>
        <button
          onClick={() => setCollapsed(false)}
          className="text-brand-200 hover:text-white underline text-[11px]"
        >
          Expand Bar
        </button>
      </div>
    );
  }

  return (
    <aside aria-label="Demo mode switcher" className={`text-slate-200 text-xs py-2 px-4 border-b ${
      portalMode === 'admin'
        ? 'bg-gradient-to-r from-purple-950 via-slate-900 to-purple-950 border-purple-800/60'
        : 'bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 border-brand-800/40'
    }`}>
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-white tracking-wide flex items-center gap-1.5">
            {portalMode === 'admin' ? (
              <span className="text-amber-400 font-bold flex items-center gap-1">
                👑 WEBSITE 2: Coordinator & Owner Portal (Port :5174)
              </span>
            ) : (
              <span className="text-brand-300 font-bold flex items-center gap-1">
                🎓 WEBSITE 1: Student & Learner Portal (Port :5173)
              </span>
            )}
          </span>
          <span className="text-slate-400 hidden xl:inline">
            (Connected to Central API: <strong className="text-emerald-400">localhost:5000</strong>)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Diagnostics Button */}
          {onOpenDiagnostics && (
            <button
              onClick={onOpenDiagnostics}
              className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shadow-sm"
              title="Run live diagnostics to check working condition of all modules"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-ping" />
              <span>Diagnostics</span>
            </button>
          )}

          {/* Role specific quick buttons based on portal mode */}
          {portalMode === 'admin' ? (
            <>
              {/* THE SOLE OWNER (EXACTLY ONE) */}
              <button
                onClick={() => handleSwitch('owner')}
                className={`px-2.5 py-1 rounded text-xs font-bold transition-all ${
                  user?.role === 'owner'
                    ? 'bg-purple-400 text-slate-950 ring-2 ring-purple-300 shadow'
                    : 'bg-purple-900/80 text-purple-200 hover:bg-purple-800 border border-purple-600'
                }`}
                title="The single Founder & Academy Owner of SkillBridge"
              >
                👑 Owner: Vikramaditya
              </button>

              <div className="h-4 w-px bg-slate-700 mx-0.5 hidden sm:block" />

              {/* COORDINATORS (MANY) */}
              <button
                onClick={() => handleSwitch('coord1')}
                className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                  user?.role === 'coordinator' && user.email === 'coordinator@skillbridge.in'
                    ? 'bg-amber-400 text-slate-950 font-bold ring-1 ring-amber-300'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                }`}
                title="Lead Coordinator: Ananya Rao (Full Stack & Web)"
              >
                Coord: Ananya (Web)
              </button>

              <button
                onClick={() => handleSwitch('coord2')}
                className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                  user?.role === 'coordinator' && user.email === 'rohan.coord@skillbridge.in'
                    ? 'bg-amber-400 text-slate-950 font-bold ring-1 ring-amber-300'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                }`}
                title="Program Coordinator: Dr. Rohan Sen (Data & AI)"
              >
                Coord: Dr. Rohan (AI)
              </button>

              <button
                onClick={() => handleSwitch('coord3')}
                className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                  user?.role === 'coordinator' && user.email === 'meera.coord@skillbridge.in'
                    ? 'bg-amber-400 text-slate-950 font-bold ring-1 ring-amber-300'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                }`}
                title="Program Coordinator: Meera Nair (Cloud & DevOps)"
              >
                Coord: Meera (Cloud)
              </button>

              {/* Cross-Link to Website 1 (Student Portal) */}
              <button
                onClick={() => openOppositeWebsite('student')}
                className="px-2.5 py-1 rounded text-xs font-bold bg-brand-600 hover:bg-brand-500 text-white transition-all shadow-sm flex items-center gap-1 ml-1"
                title="Open Public Student Website in a new tab"
              >
                <span>Student Website (5173) ↗</span>
              </button>
            </>
          ) : (
            <>
              {/* STUDENTS (MANY) */}
              <button
                onClick={() => handleSwitch('student')}
                className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                  user?.role === 'student' && user.email === 'learner@skillbridge.in'
                    ? 'bg-brand-500 text-white font-bold ring-1 ring-brand-300'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                }`}
                title="Student: Priya Sharma (Design Systems)"
              >
                Student: Priya (UX)
              </button>

              <button
                onClick={() => handleSwitch('student2')}
                className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                  user?.role === 'student' && user.email === 'rajesh.k@gmail.com'
                    ? 'bg-brand-500 text-white font-bold ring-1 ring-brand-300'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                }`}
                title="Student: Rajesh Kumar (Cloud & Backend)"
              >
                Student: Rajesh (Cloud)
              </button>

              <button
                onClick={() => handleSwitch('student3')}
                className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                  user?.role === 'student' && user.email === 'sneha.p@gmail.com'
                    ? 'bg-brand-500 text-white font-bold ring-1 ring-brand-300'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                }`}
                title="Student: Sneha Patel (Data Engineering)"
              >
                Student: Sneha (Data)
              </button>

              <button
                onClick={() => handleSwitch('student4')}
                className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                  user?.role === 'student' && user.email === 'arun.v@yahoo.com'
                    ? 'bg-brand-500 text-white font-bold ring-1 ring-brand-300'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                }`}
                title="Student: Arun Varma (DevOps)"
              >
                Student: Arun (DevOps)
              </button>

              {/* Cross-Link to Website 2 (Coordinator/Owner Admin Portal) */}
              <button
                onClick={() => openOppositeWebsite('admin')}
                className="px-2.5 py-1 rounded text-xs font-bold bg-purple-700 hover:bg-purple-600 text-white transition-all shadow-sm flex items-center gap-1 ml-1"
                title="Open Coordinator & Owner Admin Portal in a new tab"
              >
                <span>Owner & Coordinator Portal (5174) ↗</span>
              </button>
            </>
          )}

          <button
            onClick={handleResetData}
            disabled={isResetting}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 ml-1"
            title="Reset sample data to seed state"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setCollapsed(true)}
            className="text-slate-400 hover:text-white p-1"
            aria-label="Collapse bar"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

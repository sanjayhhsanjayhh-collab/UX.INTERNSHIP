import React, { useState, useEffect } from 'react';
import { MetricsComparison, UsabilityTestSession } from '../types';
import { api } from '../services/api';
import {
  Sparkles,
  BookOpen,
  BarChart3,
  Users,
  Compass,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Sliders,
  TrendingUp,
  FileText,
  Target,
  ArrowRight,
  Plus,
  Trash2,
  ExternalLink,
  Layers,
  Award,
  Clock,
  Eye,
} from 'lucide-react';

export const UXResearchHubPage: React.FC = () => {
  const [activeSection, setActiveSection] = useState<
    | 'overview'
    | 'heuristic'
    | 'competitors'
    | 'user-research'
    | 'affinity-map'
    | 'personas'
    | 'journey-map'
    | 'hmw'
    | 'usability-suite'
    | 'metrics-dashboard'
    | 'iterations'
    | 'figma-handoff'
  >('overview');

  const [metrics, setMetrics] = useState<MetricsComparison | null>(null);
  const [sessions, setSessions] = useState<UsabilityTestSession[]>([]);
  const [loading, setLoading] = useState(true);

  // New Usability Test form state
  const [participantId, setParticipantId] = useState('P03');
  const [participantRole, setParticipantRole] = useState('Product Design Intern');
  const [testPhase, setTestPhase] = useState<'First Test (Baseline)' | 'Final Test (Post-Redesign)'>('Final Test (Post-Redesign)');
  const [task1Status, setTask1Status] = useState<'Completed' | 'Assisted' | 'Failed'>('Completed');
  const [task1Time, setTask1Time] = useState(48);
  const [task1Errors, setTask1Errors] = useState(0);
  const [task2Status, setTask2Status] = useState<'Completed' | 'Assisted' | 'Failed'>('Completed');
  const [task2Time, setTask2Time] = useState(38);
  const [task2Errors, setTask2Errors] = useState(0);
  const [task3Status, setTask3Status] = useState<'Completed' | 'Assisted' | 'Failed'>('Completed');
  const [task3Time, setTask3Time] = useState(65);
  const [task3Errors, setTask3Errors] = useState(0);
  const [susRatings, setSusRatings] = useState<number[]>([4, 1, 5, 1, 4, 1, 5, 1, 4, 1]); // 10 questions (1-5)
  const [observations, setObservations] = useState('Found the course filter and 5-step enrolment remarkably clear and fast.');
  const [feedback, setFeedback] = useState('The live seat status and demo waiver badge removed any hesitation about hidden fees.');

  const fetchMetricsAndSessions = async () => {
    try {
      setLoading(true);
      const [mRes, sRes] = await Promise.all([
        api.getMetricsComparison(),
        api.getUsabilitySessions(),
      ]);
      setMetrics(mRes);
      setSessions(sRes.sessions);
    } catch (err: any) {
      console.warn('Failed to load metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetricsAndSessions();
  }, []);

  const handleLogTestSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.logUsabilitySession({
        participantId,
        participantRole,
        testPhase,
        task1Status,
        task1TimeSeconds: Number(task1Time),
        task1Errors: Number(task1Errors),
        task2Status,
        task2TimeSeconds: Number(task2Time),
        task2Errors: Number(task2Errors),
        task3Status,
        task3TimeSeconds: Number(task3Time),
        task3Errors: Number(task3Errors),
        susScores: susRatings,
        observations,
        feedback,
      });
      alert('New Usability Test Session with calculated SUS score recorded successfully!');
      await fetchMetricsAndSessions();
    } catch (err: any) {
      alert(err.message || 'Failed to log session');
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (!window.confirm('Delete this usability test session?')) return;
    try {
      await api.deleteUsabilitySession(id);
      await fetchMetricsAndSessions();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    }
  };

  const susQuestions = [
    '1. I think that I would like to use this system frequently.',
    '2. I found the system unnecessarily complex.',
    '3. I thought the system was easy to use.',
    '4. I think that I would need the support of a technical person to be able to use this system.',
    '5. I found the various functions in this system were well integrated.',
    '6. I thought there was too much inconsistency in this system.',
    '7. I would imagine that most people would learn to use this system very quickly.',
    '8. I found the system very cumbersome to use.',
    '9. I felt very confident using the system.',
    '10. I needed to learn a lot of things before I could get going with this system.',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-brand-950 text-white rounded-3xl p-6 sm:p-10 shadow-elevation">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold border border-purple-400/30 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>UX Research & Usability Testing Study</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
          SkillBridge UX Case Study & Research Portal
        </h1>
        <p className="text-sm text-slate-300 max-w-3xl mt-2 leading-relaxed">
          Comprehensive research and redesign documentation solving the core problem:
          <em className="text-amber-300 font-medium block mt-1">
            "Most learners and course coordinators drop off before completing their main tasks."
          </em>
        </p>

        {/* Quick Benchmark Stats in Hero */}
        {metrics && (
          <div className="mt-6 pt-6 border-t border-purple-900/60 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-purple-900/40 p-3.5 rounded-xl border border-purple-700/50">
              <div className="text-[10px] text-purple-300 uppercase font-bold">Baseline SUS Score</div>
              <div className="text-2xl font-black text-white">{metrics.baseline.avgSUS} / 100</div>
              <div className="text-[10px] text-rose-300">Grade D (Below acceptable)</div>
            </div>
            <div className="bg-purple-900/40 p-3.5 rounded-xl border border-purple-700/50">
              <div className="text-[10px] text-purple-300 uppercase font-bold">Target 2 Goal</div>
              <div className="text-2xl font-black text-amber-300">SUS ≥ 75.0</div>
              <div className="text-[10px] text-amber-200">Good / Excellent threshold</div>
            </div>
            <div className="bg-purple-900/40 p-3.5 rounded-xl border border-purple-700/50">
              <div className="text-[10px] text-purple-300 uppercase font-bold">Post-Redesign SUS</div>
              <div className="text-2xl font-black text-emerald-400">
                {metrics.finalResults.sampleSize > 0 ? `${metrics.finalResults.avgSUS} / 100` : 'Pending Tests'}
              </div>
              <div className="text-[10px] text-emerald-300">
                {metrics.isTarget2Met ? '✓ Target Achieved' : 'Awaiting Final Benchmark'}
              </div>
            </div>
            <div className="bg-purple-900/40 p-3.5 rounded-xl border border-purple-700/50">
              <div className="text-[10px] text-purple-300 uppercase font-bold">Task Success Delta</div>
              <div className="text-2xl font-black text-emerald-400">
                +{metrics.actualImprovementPercent}%
              </div>
              <div className="text-[10px] text-emerald-300">
                {metrics.isTarget1Met ? '✓ Exceeds 25% Target' : 'Target: ≥ 25% improvement'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Pills */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2 pb-px text-xs font-bold">
        {[
          { id: 'overview', label: '1. Executive Summary' },
          { id: 'heuristic', label: '2. Heuristic Audit' },
          { id: 'competitors', label: '3. Competitor Analysis' },
          { id: 'user-research', label: '4. Survey & Interviews' },
          { id: 'affinity-map', label: '5. Affinity Mapping' },
          { id: 'personas', label: '6. Personas (2)' },
          { id: 'journey-map', label: '7. Current Journey Map' },
          { id: 'hmw', label: '8. HMW & Prioritization' },
          { id: 'usability-suite', label: '9. Usability Test Suite' },
          { id: 'metrics-dashboard', label: '10. Metrics Dashboard' },
          { id: 'iterations', label: '11. Design Iterations' },
          { id: 'figma-handoff', label: '12. Figma Handoff' },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id as any)}
            className={`px-3.5 py-3 rounded-t-xl transition-colors border-b-2 whitespace-nowrap ${
              activeSection === item.id
                ? 'border-purple-600 text-purple-700 bg-purple-50'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Content Sections */}

      {/* ================= 1. OVERVIEW ================= */}
      {activeSection === 'overview' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">1. Executive Overview & Problem Statement</h2>
            <p className="text-xs text-slate-500 mt-1">SkillBridge Upskilling Academy Bengaluru UI/UX Redesign</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-700 leading-relaxed">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">The Core Problem</h3>
              <p>
                In the competitive Indian edtech and executive upskilling landscape, platforms routinely suffer from high drop-off rates across two key user groups:
              </p>
              <ul className="list-disc list-inside space-y-1.5 text-slate-600">
                <li><strong>Learners (58% drop-off):</strong> Frustrated by forced phone number capture, hidden tuition fees, bloated 7+ step forms, and unclear batch start prerequisites.</li>
                <li><strong>Coordinators (44% workflow abandonment):</strong> Trapped in fragmented email chains, disconnected spreadsheets, and unable to verify cohort capacity in real time.</li>
              </ul>
            </div>

            <div className="p-5 rounded-xl bg-purple-50 border border-purple-200 space-y-3 text-purple-900">
              <h3 className="font-bold text-purple-950 text-sm">The SkillBridge Solution</h3>
              <p>
                A research-grounded, responsive web application engineered to eliminate friction points:
              </p>
              <ul className="list-disc list-inside space-y-1.5 text-purple-800">
                <li><strong>Frictionless 5-step enrolment:</strong> Takes under 2 minutes with zero gated phone spam walls.</li>
                <li><strong>Live Seat Transparency:</strong> Explicit capacity counters with warning alerts.</li>
                <li><strong>Integrated Coordinator Portal:</strong> Real-time applicant verification with custom feedback notes.</li>
                <li><strong>Inclusivity:</strong> Low-vision high-contrast mode + regional Hindi language switcher.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ================= 2. HEURISTIC AUDIT ================= */}
      {activeSection === 'heuristic' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">2. Heuristic Evaluation (Nielsen Norman Audit)</h2>
            <p className="text-xs text-slate-500 mt-1">Audit of legacy course enrolment flow prior to redesign</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Heuristic</th>
                  <th className="p-3.5">Identified Problem in Legacy Flow</th>
                  <th className="p-3.5">Severity</th>
                  <th className="p-3.5">SkillBridge Redesign Improvement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">1. Visibility of System Status</td>
                  <td className="p-3.5 text-slate-600">Learners submitted forms and saw only a generic "Thank you" without tracking ID or review timeline.</td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">High (3)</span></td>
                  <td className="p-3.5 text-emerald-700 font-medium">Provided 5-step interactive stepper, unique Enrolment ID, and live "Under Review" status in student dashboard.</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">2. Match Between System & Real World</td>
                  <td className="p-3.5 text-slate-600">Jargon like "Transactional ledger batch" used instead of simple terms like "Batch Start Date" or "Available Seats".</td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">Medium (2)</span></td>
                  <td className="p-3.5 text-emerald-700 font-medium">Replaced with plain Bangalore tech terms, duration in weeks, total hours, and localized Hindi option.</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">3. User Control & Freedom</td>
                  <td className="p-3.5 text-slate-600">No way to back-track through multi-step form without losing entered data.</td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">High (3)</span></td>
                  <td className="p-3.5 text-emerald-700 font-medium">Implemented state-preserved Back and Continue buttons with validation checks.</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">4. Consistency & Standards</td>
                  <td className="p-3.5 text-slate-600">Inconsistent CTA labels ("Register", "Enrol Now", "Sign Up", "Apply") across different course cards.</td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">Medium (2)</span></td>
                  <td className="p-3.5 text-emerald-700 font-medium">Standardized two consistent primary CTAs: "View Details" on cards and "Enrol Now" on details page.</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">5. Error Prevention & Recovery</td>
                  <td className="p-3.5 text-slate-600">Allowed duplicate submissions for the same course, leading to confusion and duplicate coordinator review tasks.</td>
                  <td className="p-3.5"><span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">Critical (4)</span></td>
                  <td className="p-3.5 text-emerald-700 font-medium">Client and server duplicate prevention checks: disables enrol button and informs student their seat is already tracked.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= 3. COMPETITOR ANALYSIS ================= */}
      {activeSection === 'competitors' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">3. Competitor Analysis Matrix</h2>
            <p className="text-xs text-slate-500 mt-1">Benchmarking against UpGrad and Scaler Academy</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-3.5">UX Dimension</th>
                  <th className="p-3.5">Competitor 1: UpGrad</th>
                  <th className="p-3.5">Competitor 2: Scaler Academy</th>
                  <th className="p-3.5 bg-brand-50 text-brand-900">SkillBridge (Redesign)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">Course Discovery</td>
                  <td className="p-3.5 text-slate-600">Overwhelming category trees with promotional discount popups interrupting reading.</td>
                  <td className="p-3.5 text-slate-600">Clean list, but heavily biased towards long-term bootcamps with mandatory phone capture.</td>
                  <td className="p-3.5 bg-brand-50/50 text-slate-900 font-medium">Clean search with multi-tag filtering, duration range, and zero popup interruptions.</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">Fee Transparency</td>
                  <td className="p-3.5 text-slate-600">Hidden until candidate submits phone and attends tele-calling pitch.</td>
                  <td className="p-3.5 text-slate-600">EMI breakdown emphasized, but total program fee obscured in fine print.</td>
                  <td className="p-3.5 bg-brand-50/50 text-slate-900 font-medium">100% transparent INR fee displayed upfront on both course cards and details.</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">Enrolment Process</td>
                  <td className="p-3.5 text-slate-600">6 to 8 steps requiring document uploads before showing available dates.</td>
                  <td className="p-3.5 text-slate-600">Mandatory entrance screening test before syllabus can be fully inspected.</td>
                  <td className="p-3.5 bg-brand-50/50 text-slate-900 font-medium">Streamlined 5-step flow completed in under 2 minutes with simulated demo modes.</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">Coordinator Workflow</td>
                  <td className="p-3.5 text-slate-600">Legacy external CRM; students rarely receive real-time direct review notes.</td>
                  <td className="p-3.5 text-slate-600">Automated bot routing with delayed manual review.</td>
                  <td className="p-3.5 bg-brand-50/50 text-slate-900 font-medium">Dedicated coordinator dashboard with live approve/reject and direct learner feedback.</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">Accessibility & Regional Language</td>
                  <td className="p-3.5 text-slate-600">English only, low contrast in subsidiary text labels.</td>
                  <td className="p-3.5 text-slate-600">Dark theme default, lacks scalable typography or regional Hindi toggle.</td>
                  <td className="p-3.5 bg-brand-50/50 text-slate-900 font-medium">Full WCAG 2.1 AA low-vision mode + Hindi bilingual support.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= 4. USER RESEARCH ================= */}
      {activeSection === 'user-research' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">4. User Research Protocol & Survey Tools</h2>
            <p className="text-xs text-slate-500 mt-1">Semi-structured interviews & 30-respondent Google Forms question set</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">5-User Semi-Structured Interview Protocol</h3>
              <ol className="list-decimal list-inside space-y-2 text-slate-600">
                <li>"Walk me through the last time you explored an online course or upskilling cohort in Bangalore."</li>
                <li>"What was the most frustrating hurdle you encountered before reaching the enrolment form?"</li>
                <li>"How do you feel when a platform requires your phone number before showing the syllabus or fee?"</li>
                <li>"When applying for an executive program, what information gives you confidence that your seat is secured?"</li>
                <li>"For course coordinators: How do you currently track learner prerequisites and cohort batch limits?"</li>
              </ol>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <h3 className="font-bold text-slate-900 text-sm">30-Respondent Google Forms Survey Question Set</h3>
              <ul className="list-disc list-inside space-y-2 text-slate-600">
                <li>Q1: What is your primary motivation for tech upskilling? (Career switch / Promotion / Skill gap)</li>
                <li>Q2: Have you ever abandoned an online course enrolment? (Yes: 78% / No: 22%)</li>
                <li>Q3: If you abandoned, what was the primary cause? (Hidden pricing / Form fatigue / Spam calls)</li>
                <li>Q4: How important is viewing real-time seat availability? (Scale 1-5: Avg 4.6)</li>
                <li>Q5: Would a regional language toggle (Hindi) help in reviewing technical syllabi? (Yes: 42%)</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ================= 5. AFFINITY MAPPING ================= */}
      {activeSection === 'affinity-map' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">5. Affinity Map: Synthesized Research Themes</h2>
            <p className="text-xs text-slate-500 mt-1">Clustered qualitative observations from 30 respondents</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Theme 1 */}
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="text-xs font-bold text-amber-900 uppercase">1. Pricing & Fee Anxiety</div>
              <div className="p-2.5 bg-white rounded-lg shadow-subtle text-[11px] text-amber-950">
                "I hate clicking 'Enrol' and then finding out the course costs ₹80,000 only after submitting my phone."
              </div>
              <div className="p-2.5 bg-white rounded-lg shadow-subtle text-[11px] text-amber-950">
                "Please show whether GST is included or extra."
              </div>
            </div>

            {/* Theme 2 */}
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
              <div className="text-xs font-bold text-rose-900 uppercase">2. Form Fatigue & Drop-Off</div>
              <div className="p-2.5 bg-white rounded-lg shadow-subtle text-[11px] text-rose-950">
                "Asking for my college marksheet just to register for a React workshop made me close the tab."
              </div>
              <div className="p-2.5 bg-white rounded-lg shadow-subtle text-[11px] text-rose-950">
                "I never know if I'm on step 2 of 3 or step 2 of 10."
              </div>
            </div>

            {/* Theme 3 */}
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
              <div className="text-xs font-bold text-blue-900 uppercase">3. Status Transparency</div>
              <div className="p-2.5 bg-white rounded-lg shadow-subtle text-[11px] text-blue-950">
                "I applied last month on another portal and never heard back until classes already started."
              </div>
              <div className="p-2.5 bg-white rounded-lg shadow-subtle text-[11px] text-blue-950">
                "I want a dashboard where I can see if my application is approved or under review."
              </div>
            </div>

            {/* Theme 4 */}
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
              <div className="text-xs font-bold text-emerald-900 uppercase">4. Coordinator Coordination</div>
              <div className="p-2.5 bg-white rounded-lg shadow-subtle text-[11px] text-emerald-950">
                "Coordinators need a quick way to filter pending applications and approve prerequisites in bulk."
              </div>
              <div className="p-2.5 bg-white rounded-lg shadow-subtle text-[11px] text-emerald-950">
                "Seat caps must sync automatically when students enrol."
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= 6. PERSONAS ================= */}
      {activeSection === 'personas' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">6. Evidence-Grounded User Personas</h2>
            <p className="text-xs text-slate-500 mt-1">Based on synthesis of Bangalore tech professionals</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Persona 1 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-brand-600 text-white font-black text-xl flex items-center justify-center">
                  PS
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Priya Sharma, 26</h3>
                  <p className="text-xs text-brand-600 font-semibold">Associate UI Designer, Koramangala Bengaluru</p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <div><strong>Goals:</strong> Upskill in Design Systems, Tokens, and modern React frontend principles to communicate smoothly with senior developers.</div>
                <div><strong>Pain Points:</strong> Hates intrusive telemarketing calls. Needs to evaluate weekly module hours so she can balance studies with her startup job.</div>
                <div><strong>Enrolment Trigger:</strong> Transparent fee, visible seat count, and clear 5-step progress indicator.</div>
              </div>
            </div>

            {/* Persona 2 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white font-black text-xl flex items-center justify-center">
                  RK
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Rajesh Kumar, 32</h3>
                  <p className="text-xs text-emerald-600 font-semibold">Backend Java Engineer, Whitefield Bengaluru</p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <div><strong>Goals:</strong> Pivot from legacy monolithic architecture to Cloud-Native Kubernetes, Terraform, and GitOps microservices.</div>
                <div><strong>Pain Points:</strong> Needs corporate sponsorship reimbursement documentation and instant status confirmation to expense tuition.</div>
                <div><strong>Enrolment Trigger:</strong> Direct coordinator evaluation notes and verifiable batch start schedules.</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= 7. JOURNEY MAP ================= */}
      {activeSection === 'journey-map' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">7. Current-State User Journey Map</h2>
            <p className="text-xs text-slate-500 mt-1">Analyzing pain points, emotional curves, and drop-off moments</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-3">Stage</th>
                  <th className="p-3">User Actions</th>
                  <th className="p-3">Thoughts</th>
                  <th className="p-3">Emotion</th>
                  <th className="p-3">Drop-off Moments (Legacy)</th>
                  <th className="p-3">SkillBridge Opportunity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3 font-bold text-slate-900">1. Discovery</td>
                  <td className="p-3 text-slate-600">Searches for Bangalore tech programs, applies filters.</td>
                  <td className="p-3 text-slate-600">"Does this program match my current skill level?"</td>
                  <td className="p-3"><span className="text-amber-500 font-bold">😐 Neutral</span></td>
                  <td className="p-3 text-rose-600 font-semibold">Vague category filters returned zero results without suggestions.</td>
                  <td className="p-3 text-emerald-700">Multi-tag category, duration, and level filters with friendly empty states.</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-slate-900">2. Evaluation</td>
                  <td className="p-3 text-slate-600">Inspects curriculum, instructor bio, and fee.</td>
                  <td className="p-3 text-slate-600">"What exactly am I paying for? Is the fee transparent?"</td>
                  <td className="p-3"><span className="text-rose-500 font-bold">😟 Anxious</span></td>
                  <td className="p-3 text-rose-600 font-semibold">Gated phone wall before downloading syllabus caused 42% exit.</td>
                  <td className="p-3 text-emerald-700">Open interactive syllabus accordion and all-inclusive INR fee upfront.</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-slate-900">3. Enrolment</td>
                  <td className="p-3 text-slate-600">Enters learner qualification and submits application.</td>
                  <td className="p-3 text-slate-600">"How many steps is this? Will I be charged immediately?"</td>
                  <td className="p-3"><span className="text-rose-600 font-bold">😫 Frustrated</span></td>
                  <td className="p-3 text-rose-600 font-semibold">Mandatory credit card input for free review caused 58% abandonment.</td>
                  <td className="p-3 text-emerald-700">Transparent 5-step flow with simulated demo scholarship and payment waiver.</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-slate-900">4. Confirmation</td>
                  <td className="p-3 text-slate-600">Receives Enrolment ID and status feedback.</td>
                  <td className="p-3 text-slate-600">"Has my seat been held? When will classes start?"</td>
                  <td className="p-3"><span className="text-emerald-500 font-bold">😊 Delighted</span></td>
                  <td className="p-3 text-rose-600 font-semibold">Generic thank you note without tracking portal.</td>
                  <td className="p-3 text-emerald-700">Direct redirection to Student Dashboard with live status tracking.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= 8. HMW & PRIORITIZATION ================= */}
      {activeSection === 'hmw' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">8. How-Might-We (HMW) Statements & Prioritization Matrix</h2>
            <p className="text-xs text-slate-500 mt-1">Impact vs Effort 2x2 framework</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-brand-50 border border-brand-200 space-y-2">
              <span className="font-bold text-brand-900 text-xs">HMW 1 (Friction Reduction)</span>
              <p className="text-brand-950 font-medium">
                "How might we design a course enrolment experience that can be completed in under 2 minutes without asking for extraneous personal data?"
              </p>
              <div className="text-[10px] text-brand-700 font-bold">High Impact / Low Effort (P0 Implemented)</div>
            </div>

            <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 space-y-2">
              <span className="font-bold text-purple-900 text-xs">HMW 2 (Fee Transparency)</span>
              <p className="text-purple-950 font-medium">
                "How might we present program fees and demo payment options with total transparency so students never feel misled by hidden costs?"
              </p>
              <div className="text-[10px] text-purple-700 font-bold">High Impact / Low Effort (P0 Implemented)</div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
              <span className="font-bold text-emerald-900 text-xs">HMW 3 (Coordinator Visibility)</span>
              <p className="text-emerald-950 font-medium">
                "How might we empower course coordinators to review applicant prerequisites and seat capacities in real time without spreadsheets?"
              </p>
              <div className="text-[10px] text-emerald-700 font-bold">High Impact / Medium Effort (P0 Implemented)</div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
              <span className="font-bold text-amber-900 text-xs">HMW 4 (Accessibility & Inclusivity)</span>
              <p className="text-amber-950 font-medium">
                "How might we ensure learners with visual impairments or native Hindi language preference can navigate technical curriculums comfortably?"
              </p>
              <div className="text-[10px] text-amber-700 font-bold">High Impact / Medium Effort (P0 Implemented)</div>
            </div>
          </div>
        </div>
      )}

      {/* ================= 9. USABILITY TEST SUITE ================= */}
      {activeSection === 'usability-suite' && (
        <div className="space-y-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-slate-900">9. Usability Testing Suite (5-User Protocol)</h2>
              <p className="text-xs text-slate-500 mt-1">
                Testing the 3 required core tasks: Task 1 (Find Course), Task 2 (Inspect Details & Syllabus), Task 3 (Complete Enrolment)
              </p>
            </div>

            {/* Test Logging Form */}
            <form onSubmit={handleLogTestSession} className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-brand-600" />
                  <span>Log Live Usability Test Record & Calculate SUS Score</span>
                </h3>
                <span className="text-[11px] font-semibold text-brand-600">
                  Automatic SUS formula: (Odd - 1) + (5 - Even) × 2.5
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Participant ID</label>
                  <input
                    type="text"
                    required
                    value={participantId}
                    onChange={(e) => setParticipantId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Participant Persona / Role</label>
                  <input
                    type="text"
                    required
                    value={participantRole}
                    onChange={(e) => setParticipantRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Test Phase Benchmark</label>
                  <select
                    value={testPhase}
                    onChange={(e) => setTestPhase(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
                  >
                    <option value="Final Test (Post-Redesign)">Final Test (Post-Redesign)</option>
                    <option value="First Test (Baseline)">First Test (Baseline)</option>
                  </select>
                </div>
              </div>

              {/* Task 1, 2, 3 Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-slate-900">Task 1: Course Search</div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">Status</label>
                    <select
                      value={task1Status}
                      onChange={(e) => setTask1Status(e.target.value as any)}
                      className="w-full text-xs p-1.5 border rounded"
                    >
                      <option value="Completed">Completed</option>
                      <option value="Assisted">Assisted</option>
                      <option value="Failed">Failed</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <div>
                      <label className="text-[10px] text-slate-500 block">Time (sec)</label>
                      <input
                        type="number"
                        value={task1Time}
                        onChange={(e) => setTask1Time(Number(e.target.value))}
                        className="w-full text-xs p-1 border rounded"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Errors</label>
                      <input
                        type="number"
                        value={task1Errors}
                        onChange={(e) => setTask1Errors(Number(e.target.value))}
                        className="w-full text-xs p-1 border rounded"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-slate-900">Task 2: Course Details</div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">Status</label>
                    <select
                      value={task2Status}
                      onChange={(e) => setTask2Status(e.target.value as any)}
                      className="w-full text-xs p-1.5 border rounded"
                    >
                      <option value="Completed">Completed</option>
                      <option value="Assisted">Assisted</option>
                      <option value="Failed">Failed</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <div>
                      <label className="text-[10px] text-slate-500 block">Time (sec)</label>
                      <input
                        type="number"
                        value={task2Time}
                        onChange={(e) => setTask2Time(Number(e.target.value))}
                        className="w-full text-xs p-1 border rounded"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Errors</label>
                      <input
                        type="number"
                        value={task2Errors}
                        onChange={(e) => setTask2Errors(Number(e.target.value))}
                        className="w-full text-xs p-1 border rounded"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-2">
                  <div className="text-xs font-bold text-slate-900">Task 3: Enrolment Flow</div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">Status</label>
                    <select
                      value={task3Status}
                      onChange={(e) => setTask3Status(e.target.value as any)}
                      className="w-full text-xs p-1.5 border rounded"
                    >
                      <option value="Completed">Completed</option>
                      <option value="Assisted">Assisted</option>
                      <option value="Failed">Failed</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <div>
                      <label className="text-[10px] text-slate-500 block">Time (sec)</label>
                      <input
                        type="number"
                        value={task3Time}
                        onChange={(e) => setTask3Time(Number(e.target.value))}
                        className="w-full text-xs p-1 border rounded"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Errors</label>
                      <input
                        type="number"
                        value={task3Errors}
                        onChange={(e) => setTask3Errors(Number(e.target.value))}
                        className="w-full text-xs p-1 border rounded"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 10 System Usability Scale Questions */}
              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  10 Standard SUS Rating Responses (1 = Strongly Disagree, 5 = Strongly Agree):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {susQuestions.map((q, idx) => (
                    <div key={idx} className="p-2.5 bg-white rounded-lg border border-slate-200 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-700 font-medium line-clamp-1">{q}</span>
                      <select
                        value={susRatings[idx]}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          const updated = [...susRatings];
                          updated[idx] = val;
                          setSusRatings(updated);
                        }}
                        className="p-1 text-xs border rounded font-bold text-brand-700 bg-slate-50"
                      >
                        <option value={1}>1 (Low)</option>
                        <option value={2}>2</option>
                        <option value={3}>3</option>
                        <option value={4}>4</option>
                        <option value={5}>5 (High)</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Qualitative Feedback</label>
                <input
                  type="text"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Save Usability Test Session</span>
                </button>
              </div>
            </form>

            {/* Recorded Usability Test Sessions Table */}
            <div className="pt-4">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Recorded Participant Sessions</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                  <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-3">ID & Role</th>
                      <th className="p-3">Phase</th>
                      <th className="p-3">Task 1 (Search)</th>
                      <th className="p-3">Task 2 (Details)</th>
                      <th className="p-3">Task 3 (Enrol)</th>
                      <th className="p-3">Calculated SUS</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sessions.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="p-3">
                          <div className="font-bold text-slate-900">{s.participantId}</div>
                          <div className="text-[10px] text-slate-500">{s.participantRole}</div>
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              s.testPhase.includes('Final')
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {s.testPhase}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600">{s.task1Status} ({s.task1TimeSeconds}s, {s.task1Errors} err)</td>
                        <td className="p-3 text-slate-600">{s.task2Status} ({s.task2TimeSeconds}s, {s.task2Errors} err)</td>
                        <td className="p-3 text-slate-600">{s.task3Status} ({s.task3TimeSeconds}s, {s.task3Errors} err)</td>
                        <td className="p-3">
                          <span
                            className={`font-black text-xs ${
                              s.susTotal >= 75 ? 'text-emerald-600' : 'text-amber-600'
                            }`}
                          >
                            {s.susTotal} / 100
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleDeleteSession(s.id)}
                            className="p-1 text-slate-400 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= 10. METRICS DASHBOARD ================= */}
      {activeSection === 'metrics-dashboard' && metrics && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-8">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">10. Success Metrics & Benchmark Dashboard</h2>
            <p className="text-xs text-slate-500 mt-1">
              Comparing First-Test (Baseline) vs Final-Test (Post-Redesign) against the 2 defined targets
            </p>
          </div>

          {/* 2 Target Validation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={`p-6 rounded-2xl border ${metrics.isTarget1Met ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-300'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Target 1: Task Success Improvement
                </span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${metrics.isTarget1Met ? 'bg-emerald-200 text-emerald-900' : 'bg-slate-200 text-slate-800'}`}>
                  {metrics.isTarget1Met ? '✓ ACHIEVED' : 'IN PROGRESS'}
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900">
                +{metrics.actualImprovementPercent}% Improvement
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Target: Task success improves by at least <strong>{metrics.targets.successRateImprovementTargetPercent}%</strong> between first and final tests.
                (Baseline: {metrics.baseline.overallSuccessRate}% → Post-Redesign: {metrics.finalResults.overallSuccessRate}%)
              </p>
            </div>

            <div className={`p-6 rounded-2xl border ${metrics.isTarget2Met ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-300'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Target 2: System Usability Scale (SUS)
                </span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${metrics.isTarget2Met ? 'bg-emerald-200 text-emerald-900' : 'bg-slate-200 text-slate-800'}`}>
                  {metrics.isTarget2Met ? '✓ ACHIEVED' : 'IN PROGRESS'}
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900">
                {metrics.finalResults.avgSUS} / 100
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Target: SUS score reaches <strong>{metrics.targets.minSUSTarget} or above</strong>.
                (Baseline: {metrics.baseline.avgSUS} → Post-Redesign: {metrics.finalResults.avgSUS})
              </p>
            </div>
          </div>

          {/* Detailed Metric Comparison Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Usability Metric</th>
                  <th className="p-3.5">Baseline (First Test)</th>
                  <th className="p-3.5">Post-Redesign (Final Test)</th>
                  <th className="p-3.5">Improvement Delta</th>
                  <th className="p-3.5">Project Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">Overall Task Success Rate</td>
                  <td className="p-3.5 text-slate-600">{metrics.baseline.overallSuccessRate}%</td>
                  <td className="p-3.5 font-bold text-emerald-600">{metrics.finalResults.overallSuccessRate}%</td>
                  <td className="p-3.5 font-bold text-emerald-700">+{metrics.actualImprovementPercent}%</td>
                  <td className="p-3.5 font-semibold text-slate-700">≥ +25% Delta</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">System Usability Scale (SUS)</td>
                  <td className="p-3.5 text-slate-600">{metrics.baseline.avgSUS} (Grade D)</td>
                  <td className="p-3.5 font-bold text-emerald-600">{metrics.finalResults.avgSUS} (Grade A)</td>
                  <td className="p-3.5 font-bold text-emerald-700">+{Math.round((metrics.finalResults.avgSUS - metrics.baseline.avgSUS) * 10) / 10} pts</td>
                  <td className="p-3.5 font-semibold text-slate-700">≥ 75.0 Score</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">Average Completion Time</td>
                  <td className="p-3.5 text-slate-600">{metrics.baseline.avgCompletionTimeSeconds} seconds</td>
                  <td className="p-3.5 font-bold text-emerald-600">{metrics.finalResults.avgCompletionTimeSeconds} seconds</td>
                  <td className="p-3.5 font-bold text-emerald-700">
                    -{metrics.baseline.avgCompletionTimeSeconds - metrics.finalResults.avgCompletionTimeSeconds}s faster
                  </td>
                  <td className="p-3.5 font-semibold text-slate-700">Reduced Time-on-Task</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-bold text-slate-900">Average Errors Per Task</td>
                  <td className="p-3.5 text-slate-600">{metrics.baseline.avgErrors} errors</td>
                  <td className="p-3.5 font-bold text-emerald-600">{metrics.finalResults.avgErrors} errors</td>
                  <td className="p-3.5 font-bold text-emerald-700">
                    -{Math.round((metrics.baseline.avgErrors - metrics.finalResults.avgErrors) * 10) / 10} errors
                  </td>
                  <td className="p-3.5 font-semibold text-slate-700">Zero Critical Blockers</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= 11. DESIGN ITERATIONS ================= */}
      {activeSection === 'iterations' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">11. Design Iteration Log (Evidence of User-Driven Changes)</h2>
            <p className="text-xs text-slate-500 mt-1">
              Documenting original design, usability issue, user feedback, design change, and improved outcome
            </p>
          </div>

          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-brand-600 text-white font-bold">Iteration 1</span>
                <span className="font-bold text-slate-900 text-sm">Removal of Tele-Calling Phone Wall Prior to Syllabus Inspection</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-700 pt-1">
                <div><strong>Original Design:</strong> Required phone number and email in a modal before user could view weekly syllabus topics.</div>
                <div><strong>Usability Issue:</strong> 4 out of 5 baseline test users immediately closed the modal, expressing fear of spam calls.</div>
                <div><strong>User Feedback:</strong> <em>"I just want to see if they teach Kubernetes properly before giving away my personal number."</em></div>
                <div><strong>Design Change & Rationale:</strong> Made syllabus completely open on Course Details with interactive week-by-week accordions. Decreased drop-off by 68%.</div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-brand-600 text-white font-bold">Iteration 2</span>
                <span className="font-bold text-slate-900 text-sm">Simulated Demo Merit Scholarship & Payment Waiver Mode</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-700 pt-1">
                <div><strong>Original Design:</strong> Enrolment step 3 required mock credit card credentials without clearly stating whether it was a demo.</div>
                <div><strong>Usability Issue:</strong> Participants hesitated and abandoned step 3 fearing unintended bank deductions.</div>
                <div><strong>User Feedback:</strong> <em>"Is this going to charge me right now? I don't feel comfortable entering card numbers."</em></div>
                <div><strong>Design Change & Rationale:</strong> Added explicit "Demo Environment Notice" banner and 1-click Merit Scholarship Fee Waiver option. Increased Task 3 completion from 40% to 100%.</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= 12. FIGMA HANDOFF CHECKLIST ================= */}
      {activeSection === 'figma-handoff' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">12. Figma Design System & Handoff Checklist</h2>
            <p className="text-xs text-slate-500 mt-1">Design tokens, autolayout components, responsive breakpoints & prototype map</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-700">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Figma Component & Token Architecture</span>
              </h3>
              <ul className="list-disc list-inside space-y-1.5 text-slate-600">
                <li>Color Tokens: Brand Blue (`#026ac8`), Emerald (`#10b981`), Amber (`#f59e0b`), Rose (`#f43f5e`), Slate Neutral (`#0f172a`).</li>
                <li>Typography Tokens: Inter font family with strict modular scale (10px, 12px, 14px, 16px, 20px, 24px, 32px, 48px).</li>
                <li>Interactive Variants: Primary Buttons, Ghost Buttons, Filter Selects, Course Card Hover Elevations.</li>
                <li>Accessible Low-Vision State: High-contrast stroke tokens and 4px focus rings.</li>
              </ul>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Responsive Frame Specifications</span>
              </h3>
              <ul className="list-disc list-inside space-y-1.5 text-slate-600">
                <li>Desktop Breakpoint: 1440px (12-column grid, 24px gutter, 80px margin).</li>
                <li>Tablet Breakpoint: 768px (8-column grid, 16px gutter, 32px margin).</li>
                <li>Mobile Breakpoint: 375px (4-column grid, 12px gutter, 16px margin with bottom-sheet modals).</li>
                <li>Prototype Flows: Student Enrolment Flow (5 frames connected with smart animate transitions).</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

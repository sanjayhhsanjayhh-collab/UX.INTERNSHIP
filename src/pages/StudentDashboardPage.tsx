import React, { useState, useEffect } from 'react';
import { Course, Enrolment } from '../types';
import { CourseCard } from '../components/course/CourseCard';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { Modal } from '../components/common/Modal';
import {
  User,
  BookOpen,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Bookmark,
  Calendar,
  ArrowRight,
  MapPin,
  Mail,
  Phone,
  FileText,
  Sliders,
  Printer,
  Download,
  Award,
} from 'lucide-react';

interface StudentDashboardPageProps {
  onNavigate: (page: string, param?: string) => void;
  savedCourseIds: string[];
  onToggleSave: (courseId: string) => void;
  initialTab?: string;
}

export const StudentDashboardPage: React.FC<StudentDashboardPageProps> = ({
  onNavigate,
  savedCourseIds,
  onToggleSave,
  initialTab = 'enrolled',
}) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<'enrolled' | 'pending' | 'rejected' | 'saved' | 'history'>(
    (initialTab as any) || 'enrolled'
  );

  const [enrolments, setEnrolments] = useState<Enrolment[]>([]);
  const [savedCourses, setSavedCourses] = useState<Course[]>([]);
  const [selectedReceiptEnrolment, setSelectedReceiptEnrolment] = useState<Enrolment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [enrRes, savRes] = await Promise.all([
        api.getEnrolments(),
        api.getSavedCourses(),
      ]);
      setEnrolments(enrRes.enrolments);
      setSavedCourses(savRes.savedCourses);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const approvedEnrolments = enrolments.filter(e => e.status === 'approved');
  const pendingEnrolments = enrolments.filter(e => e.status === 'pending');
  const rejectedEnrolments = enrolments.filter(e => e.status === 'rejected' || e.status === 'cancelled');

  const getStatusBadge = (status: Enrolment['status']) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle className="w-3.5 h-3.5" />
            Approved & Seat Reserved
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
            <Clock className="w-3.5 h-3.5" />
            Under Coordinator Review
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
            <XCircle className="w-3.5 h-3.5" />
            Application Rejected
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Student Welcome & Profile Banner */}
      <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-600 text-white font-extrabold text-2xl flex items-center justify-center border-2 border-brand-400 shadow-md">
            {user?.fullName.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black tracking-tight">{user?.fullName}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-400/20 text-brand-200 border border-brand-400/30 uppercase">
                Learner
              </span>
            </div>
            <p className="text-xs text-brand-200 mt-0.5 flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-brand-300" />
                {user?.email}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-brand-300" />
                {user?.city || 'Bengaluru'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-stretch md:self-auto">
          <button
            onClick={() => onNavigate('courses')}
            className="flex-1 md:flex-initial px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
          >
            <BookOpen className="w-4 h-4" />
            <span>Explore Courses</span>
          </button>
          <button
            onClick={() => onNavigate('profile')}
            className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold transition-all border border-white/20"
            title="Account Settings"
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2 pb-px">
        <button
          onClick={() => setActiveTab('enrolled')}
          className={`px-4 py-3 text-xs font-bold rounded-t-xl transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'enrolled'
              ? 'border-brand-600 text-brand-700 bg-brand-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          <span>Enrolled Programs ({approvedEnrolments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-3 text-xs font-bold rounded-t-xl transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'pending'
              ? 'border-brand-600 text-brand-700 bg-brand-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Pending Applications ({pendingEnrolments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('saved')}
          className={`px-4 py-3 text-xs font-bold rounded-t-xl transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'saved'
              ? 'border-brand-600 text-brand-700 bg-brand-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Saved Courses ({savedCourses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-3 text-xs font-bold rounded-t-xl transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'history'
              ? 'border-brand-600 text-brand-700 bg-brand-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Enrolment History ({enrolments.length})</span>
        </button>

        {rejectedEnrolments.length > 0 && (
          <button
            onClick={() => setActiveTab('rejected')}
            className={`px-4 py-3 text-xs font-bold rounded-t-xl transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'rejected'
                ? 'border-rose-600 text-rose-700 bg-rose-50/50'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <XCircle className="w-4 h-4" />
            <span>Unsuccessful ({rejectedEnrolments.length})</span>
          </button>
        )}
      </div>

      {/* Tab Panels */}
      <div>
        {/* ================= ENROLLED (APPROVED) ================= */}
        {activeTab === 'enrolled' && (
          <div className="space-y-6">
            {approvedEnrolments.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {approvedEnrolments.map((enr) => (
                  <div
                    key={enr.id}
                    className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-card transition-all space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-brand-100 text-brand-800">
                          {enr.courseCategory}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-1">
                          {enr.courseTitle}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          Tracking ID: <strong>{enr.id}</strong>
                        </p>
                      </div>
                      {getStatusBadge(enr.status)}
                    </div>

                    {enr.coordinatorNotes && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-900">
                        <strong className="block mb-0.5">Coordinator Feedback:</strong>
                        {enr.coordinatorNotes}
                      </div>
                    )}

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-500">
                        Enrolled: {new Date(enr.enrolledAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedReceiptEnrolment(enr)}
                          className="font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200 flex items-center gap-1.5 transition-colors"
                        >
                          <Award className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Admission Letter & Receipt</span>
                        </button>
                        <button
                          onClick={() => onNavigate('course-details', enr.courseId)}
                          className="font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1 px-2 py-1.5"
                        >
                          <span>Curriculum</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
                <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">No active enrolments yet</h3>
                <p className="text-xs text-slate-500 mt-1 mb-5">
                  Browse our Bangalore technology programs and enrol to see your schedule here.
                </p>
                <button
                  onClick={() => onNavigate('courses')}
                  className="px-5 py-2.5 bg-brand-600 text-white font-bold text-xs rounded-xl"
                >
                  Browse Course Catalog
                </button>
              </div>
            )}
          </div>
        )}

        {/* ================= PENDING APPLICATIONS ================= */}
        {activeTab === 'pending' && (
          <div className="space-y-6">
            {pendingEnrolments.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pendingEnrolments.map((enr) => (
                  <div
                    key={enr.id}
                    className="bg-white rounded-2xl border border-amber-200 p-6 shadow-sm space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                          {enr.courseCategory}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-1">
                          {enr.courseTitle}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          Tracking ID: <strong>{enr.id}</strong>
                        </p>
                      </div>
                      {getStatusBadge(enr.status)}
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                      <div><strong>Current Stage:</strong> Admissions verification in queue</div>
                      <div><strong>Location:</strong> {enr.city}</div>
                      <div><strong>Qualification:</strong> {enr.qualification}</div>
                      {enr.coordinatorNotes && (
                        <div className="text-amber-800 pt-1 border-t border-slate-200">
                          <em>Note: {enr.coordinatorNotes}</em>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        Submitted: {new Date(enr.enrolledAt).toLocaleDateString('en-IN')}
                      </span>
                      <button
                        onClick={() => onNavigate('course-details', enr.courseId)}
                        className="font-bold text-brand-600 hover:underline"
                      >
                        View Course Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                You have no pending course applications awaiting verification.
              </div>
            )}
          </div>
        )}

        {/* ================= SAVED COURSES ================= */}
        {activeTab === 'saved' && (
          <div className="space-y-6">
            {savedCourses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {savedCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    isSaved={true}
                    onToggleSave={onToggleSave}
                    onViewDetails={(id) => onNavigate('course-details', id)}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
                <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">No saved courses</h3>
                <p className="text-xs text-slate-500 mt-1 mb-5">
                  Save courses you're interested in by clicking the bookmark icon on any course card.
                </p>
                <button
                  onClick={() => onNavigate('courses')}
                  className="px-5 py-2.5 bg-brand-600 text-white font-bold text-xs rounded-xl"
                >
                  Explore Courses
                </button>
              </div>
            )}
          </div>
        )}

        {/* ================= ENROLMENT HISTORY TABLE ================= */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/60">
              <h3 className="font-bold text-slate-900 text-sm">Comprehensive Application Log</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Enrolment ID</th>
                    <th className="px-6 py-3">Course Title</th>
                    <th className="px-6 py-3">Date Applied</th>
                    <th className="px-6 py-3">Fee</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enrolments.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-mono font-bold text-brand-700">{e.id}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">{e.courseTitle}</td>
                      <td className="px-6 py-4 text-slate-500">{new Date(e.enrolledAt).toLocaleDateString('en-IN')}</td>
                      <td className="px-6 py-4 font-bold text-slate-900">₹{e.feeINR.toLocaleString('en-IN')}</td>
                      <td className="px-6 py-4">{getStatusBadge(e.status)}</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => onNavigate('course-details', e.courseId)}
                          className="font-bold text-brand-600 hover:underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                  {enrolments.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                        No enrolment history records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= REJECTED ENROLMENTS ================= */}
        {activeTab === 'rejected' && (
          <div className="space-y-4">
            {rejectedEnrolments.map((enr) => (
              <div key={enr.id} className="bg-white rounded-2xl border border-rose-200 p-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{enr.courseTitle}</h3>
                    <p className="text-xs text-slate-500">ID: {enr.id}</p>
                  </div>
                  {getStatusBadge(enr.status)}
                </div>
                {enr.coordinatorNotes && (
                  <div className="mt-3 p-3 rounded-xl bg-rose-50 text-xs text-rose-900">
                    <strong>Reason for decline:</strong> {enr.coordinatorNotes}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Official Admission Letter & Tuition Receipt Modal */}
      {selectedReceiptEnrolment && (
        <Modal
          isOpen={!!selectedReceiptEnrolment}
          onClose={() => setSelectedReceiptEnrolment(null)}
          title="Official Enrolment Confirmation & Tuition Receipt"
        >
          <div className="space-y-6 text-slate-800" id="admission-receipt">
            {/* Header Letterhead */}
            <div className="flex items-center justify-between border-b pb-4 border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-700 flex items-center justify-center text-white font-black text-sm shadow-md">
                  SB
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 leading-tight">SkillBridge Upskilling Academy</h2>
                  <p className="text-[11px] text-slate-500">Bangalore Innovation Campus, Indiranagar, Bengaluru - 560038</p>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Confirmed Admission
                </span>
                <p className="text-[10px] text-slate-400 mt-1">Ref: {selectedReceiptEnrolment.id}</p>
              </div>
            </div>

            {/* Learner & Course Meta */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 block uppercase">Student Name</span>
                <span className="font-bold text-slate-900">{selectedReceiptEnrolment.studentName || user?.fullName}</span>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 block uppercase">Registered Email</span>
                <span className="font-bold text-slate-900">{selectedReceiptEnrolment.studentEmail || user?.email}</span>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 block uppercase">Campus Locality</span>
                <span className="font-bold text-slate-900">{selectedReceiptEnrolment.city || 'Bengaluru'}</span>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 block uppercase">Program Track</span>
                <span className="font-bold text-brand-700">{selectedReceiptEnrolment.courseCategory || 'Technical'}</span>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 block uppercase">Enrolment Date</span>
                <span className="font-bold text-slate-900">
                  {new Date(selectedReceiptEnrolment.enrolledAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 block uppercase">Batch Status</span>
                <span className="font-bold text-emerald-700">Seat Reserved</span>
              </div>
            </div>

            {/* Program Details Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Program / Cohort Description</th>
                    <th className="p-3 text-right">Fee Status</th>
                    <th className="p-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{selectedReceiptEnrolment.courseTitle}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">Comprehensive Bootcamp Curriculum & Industry Mentorship</div>
                    </td>
                    <td className="p-3 text-right text-emerald-700 font-bold">
                      {selectedReceiptEnrolment.paymentMode === 'demo_scholarship'
                        ? '100% Merit Scholarship'
                        : 'Tuition Cleared (Paid)'}
                    </td>
                    <td className="p-3 text-right font-extrabold text-slate-900">
                      ₹{selectedReceiptEnrolment.feeINR.toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Authorized Signature & Stamp */}
            <div className="flex items-end justify-between pt-4 border-t border-slate-200 text-xs">
              <div className="space-y-1">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Verification Security Code</div>
                <div className="font-mono text-[11px] text-slate-700 bg-slate-100 px-2 py-1 rounded inline-block font-bold">
                  VERIFIED-BLR-{selectedReceiptEnrolment.id.slice(-6).toUpperCase()}
                </div>
              </div>
              <div className="text-right">
                <div className="font-serif italic font-bold text-slate-800 text-base">Vikramaditya Hegde</div>
                <div className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Dean of Academics & Platform Founder</div>
                <div className="text-[9px] text-slate-400">SkillBridge Bengaluru Academic Council</div>
              </div>
            </div>

            {/* Actions: Print & Close */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedReceiptEnrolment(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

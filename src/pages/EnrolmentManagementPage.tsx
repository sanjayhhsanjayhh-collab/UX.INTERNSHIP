import React, { useState, useEffect } from 'react';
import { Enrolment, EnrolmentStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Modal } from '../components/common/Modal';
import {
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Filter,
  Eye,
  FileText,
  User,
  MapPin,
  Calendar,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';

interface EnrolmentManagementPageProps {
  onNavigate: (page: string, param?: string) => void;
  initialEnrolmentId?: string;
}

export const EnrolmentManagementPage: React.FC<EnrolmentManagementPageProps> = ({
  onNavigate,
  initialEnrolmentId,
}) => {
  const { user } = useAuth();
  const [enrolments, setEnrolments] = useState<Enrolment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedEnrolment, setSelectedEnrolment] = useState<Enrolment | null>(null);
  const [coordinatorNotes, setCoordinatorNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchEnrolments = async () => {
    try {
      setLoading(true);
      const res = await api.getEnrolments();
      setEnrolments(res.enrolments);

      if (initialEnrolmentId) {
        const found = res.enrolments.find(e => e.id === initialEnrolmentId);
        if (found) {
          setSelectedEnrolment(found);
          setCoordinatorNotes(found.coordinatorNotes || '');
        }
      }
    } catch (err: any) {
      alert(err.message || 'Failed to load enrolments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'coordinator' || user?.role === 'owner') {
      fetchEnrolments();
    } else {
      setLoading(false);
    }
  }, [user]);

  const openReviewModal = (enr: Enrolment) => {
    setSelectedEnrolment(enr);
    setCoordinatorNotes(enr.coordinatorNotes || '');
  };

  const handleUpdateStatus = async (status: EnrolmentStatus) => {
    if (!selectedEnrolment) return;
    try {
      setUpdating(true);
      await api.updateEnrolmentStatus(selectedEnrolment.id, status, coordinatorNotes);
      setSelectedEnrolment(null);
      await fetchEnrolments();
    } catch (err: any) {
      alert(err.message || 'Failed to update enrolment status');
    } finally {
      setUpdating(false);
    }
  };

  if (user?.role !== 'coordinator' && user?.role !== 'owner') {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900 mb-1">Staff Authentication Required</h2>
        <p className="text-xs text-slate-600 mb-4 leading-relaxed">
          Applicant review and enrolment management is restricted to authorized coordinators and academy owners.
        </p>
        <button
          onClick={() => onNavigate('login')}
          className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
        >
          Sign In to Staff Portal
        </button>
      </div>
    );
  }

  const filteredEnrolments = enrolments.filter(e => {
    const matchesSearch =
      e.studentName.toLowerCase().includes(search.toLowerCase()) ||
      e.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
      e.courseTitle.toLowerCase().includes(search.toLowerCase()) ||
      e.id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || e.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Admissions & Enrolment Verification
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900">
          Learner Enrolment Management
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review candidate qualifications, verify Bangalore cohort prerequisites, approve or decline applications.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate name, email, or ID..."
            className="w-full pl-10 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-600">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="py-1.5 px-3 rounded-lg border border-slate-300 text-xs font-medium bg-slate-50 text-slate-800"
          >
            <option value="all">All Enrolments ({enrolments.length})</option>
            <option value="pending">Pending Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Enrolments Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Learner Name & Contact</th>
                <th className="px-6 py-3.5">Course Applied</th>
                <th className="px-6 py-3.5">Submission Date</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEnrolments.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900">{e.studentName}</div>
                    <div className="text-slate-500 text-[11px]">{e.studentEmail}</div>
                    <div className="text-[10px] text-slate-400">{e.studentPhone} • {e.city}</div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-900 max-w-xs line-clamp-1">{e.courseTitle}</div>
                    <div className="text-[11px] text-brand-600 font-semibold">{e.courseCategory}</div>
                    <div className="text-[10px] text-slate-400 font-mono">ID: {e.id}</div>
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {new Date(e.enrolledAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        e.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : e.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {e.status === 'approved' && <CheckCircle className="w-3 h-3" />}
                      {e.status === 'pending' && <Clock className="w-3 h-3" />}
                      {e.status === 'rejected' && <XCircle className="w-3 h-3" />}
                      <span>{e.status.toUpperCase()}</span>
                    </span>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openReviewModal(e)}
                      className="px-3 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold text-xs transition-colors"
                    >
                      Review Application
                    </button>
                  </td>
                </tr>
              ))}
              {filteredEnrolments.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No enrolments match the selected search or filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Enrolment Modal */}
      {selectedEnrolment && (
        <Modal
          isOpen={Boolean(selectedEnrolment)}
          onClose={() => setSelectedEnrolment(null)}
          title={`Enrolment Application: ${selectedEnrolment.id}`}
          maxWidth="lg"
        >
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Applicant:</span>
                <span className="font-bold text-slate-900">{selectedEnrolment.studentName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Email:</span>
                <span className="font-semibold text-slate-800">{selectedEnrolment.studentEmail}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Course Target:</span>
                <span className="font-bold text-slate-900">{selectedEnrolment.courseTitle}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Academic Qualification:</span>
                <span className="font-semibold text-slate-800">{selectedEnrolment.qualification}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Experience Level:</span>
                <span className="font-semibold text-slate-800">{selectedEnrolment.experienceLevel}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Location / City:</span>
                <span className="font-semibold text-slate-800">{selectedEnrolment.city}</span>
              </div>
              <div className="py-1">
                <span className="text-slate-500 block mb-1">Stated Learning Objective:</span>
                <p className="p-2.5 rounded bg-white border border-slate-200 text-slate-700 italic">
                  "{selectedEnrolment.learningObjectiveReason}"
                </p>
              </div>
            </div>

            {/* Coordinator Feedback Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Coordinator Evaluation Notes (Visible to Student):
              </label>
              <textarea
                rows={3}
                value={coordinatorNotes}
                onChange={(e) => setCoordinatorNotes(e.target.value)}
                placeholder="e.g. Prerequisites verified. Seat confirmed for December cohort."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium focus:border-brand-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSelectedEnrolment(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus('rejected')}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all"
                >
                  Reject Application
                </button>
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus('approved')}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Approve & Confirm Seat</span>
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

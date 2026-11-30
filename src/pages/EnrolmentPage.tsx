import React, { useState, useEffect } from 'react';
import { Course, Enrolment } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import {
  Check,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  Clock,
  MapPin,
  Calendar,
  Globe,
  Award,
  CreditCard,
  FileText,
  UserCheck,
} from 'lucide-react';

interface EnrolmentPageProps {
  courseId: string;
  onNavigate: (page: string, param?: string) => void;
  onEnrolmentSuccess?: (enrolment: Enrolment) => void;
}

export const EnrolmentPage: React.FC<EnrolmentPageProps> = ({
  courseId,
  onNavigate,
  onEnrolmentSuccess,
}) => {
  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 5-Step state
  const [step, setStep] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);
  const [completedEnrolment, setCompletedEnrolment] = useState<Enrolment | null>(null);

  // Form Fields
  const [qualification, setQualification] = useState('Bachelor of Engineering / B.Tech');
  const [experienceLevel, setExperienceLevel] = useState('1-3 years');
  const [city, setCity] = useState('Bengaluru (Koramangala)');
  const [learningObjectiveReason, setLearningObjectiveReason] = useState(
    'Upskilling for high-scale enterprise engineering roles in Bangalore tech firms.'
  );
  const [paymentMode, setPaymentMode] = useState<'demo_scholarship' | 'demo_upi' | 'demo_card'>('demo_scholarship');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        const data = await api.getCourseById(courseId);
        setCourse(data.course);
        if (data.isEnrolled) {
          setError('You are already enrolled in this course! Check your Student Dashboard.');
        }
      } catch (err: any) {
        setError(err.message || 'Course not found');
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  const validateStep2 = () => {
    const errors: { [key: string]: string } = {};
    if (!qualification.trim()) errors.qualification = 'Please select or enter your qualification.';
    if (!city.trim()) errors.city = 'Please specify your city or Bengaluru locality.';
    if (!learningObjectiveReason.trim()) errors.learningObjectiveReason = 'Please state your learning objective.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (step === 2 && !validateStep2()) {
      return;
    }
    setStep(prev => Math.min(prev + 1, 5));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setStep(prev => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitEnrolment = async () => {
    if (!agreeTerms) {
      alert('Please agree to the prerequisite and attendance declaration to proceed.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const res = await api.createEnrolment({
        courseId,
        qualification,
        experienceLevel,
        city,
        learningObjectiveReason,
        paymentMode,
        agreeTerms,
      });

      setCompletedEnrolment(res.enrolment);
      if (onEnrolmentSuccess) onEnrolmentSuccess(res.enrolment);
      setStep(5);
    } catch (err: any) {
      setError(err.message || 'Enrolment submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-600">Preparing enrolment workflow...</p>
      </div>
    );
  }

  if (error && !completedEnrolment) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="p-8 bg-white rounded-2xl border border-slate-200 shadow-card">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-slate-900 mb-2">Enrolment Notice</h2>
          <p className="text-sm text-slate-600 mb-6">{error}</p>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => onNavigate('student-dashboard')}
              className="px-5 py-2.5 bg-brand-600 text-white font-bold text-xs rounded-xl"
            >
              Go to Student Dashboard
            </button>
            <button
              onClick={() => onNavigate('courses')}
              className="px-5 py-2.5 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50"
            >
              Browse Other Courses
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!course) return null;

  const stepsMeta = [
    { num: 1, label: t('step1Title') },
    { num: 2, label: t('step2Title') },
    { num: 3, label: t('step3Title') },
    { num: 4, label: t('step4Title') },
    { num: 5, label: t('step5Title') },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header with Language Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Frictionless Enrolment Flow
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('enrolmentPortalTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {t('enrolmentSubtitle')}
          </p>
        </div>

        {/* Hindi Language Toggle for this page */}
        <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-100 p-1.5 rounded-xl border border-slate-200">
          <Globe className="w-4 h-4 text-slate-500 ml-1.5" />
          <button
            onClick={() => setLanguage('en')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              language === 'en'
                ? 'bg-white text-brand-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            English
          </button>
          <button
            onClick={() => setLanguage('hi')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              language === 'hi'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            हिन्दी (Hindi)
          </button>
        </div>
      </div>

      {/* Progress Stepper Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm">
        <div className="grid grid-cols-5 gap-2 relative">
          {stepsMeta.map((s) => {
            const isCompleted = step > s.num;
            const isCurrent = step === s.num;
            return (
              <div key={s.num} className="flex flex-col items-center text-center">
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all ${
                    isCompleted
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : isCurrent
                      ? 'bg-brand-600 text-white shadow-md shadow-brand-500/20 ring-4 ring-brand-100'
                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4 sm:w-5 sm:h-5" /> : s.num}
                </div>
                <span
                  className={`mt-2 text-[10px] sm:text-xs font-semibold hidden sm:inline-block leading-tight ${
                    isCurrent
                      ? 'text-brand-700 font-bold'
                      : isCompleted
                      ? 'text-emerald-700'
                      : 'text-slate-400'
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Step Content Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-elevation p-6 sm:p-8">
        {/* ================= STEP 1 ================= */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">{t('step1Heading')}</h2>
              <p className="text-xs text-slate-500 mt-1">{t('selectedCourseInfo')}</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <img
                  src={course.image}
                  alt={course.title}
                  className="w-20 h-20 rounded-xl object-cover border border-slate-200 shrink-0"
                />
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-100 text-brand-800">
                    {course.category}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{course.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2 font-medium">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {course.durationWeeks} {t('weeks')}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Starts: {new Date(course.batchStartDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      Bengaluru Campus + Live
                    </span>
                  </div>
                </div>
              </div>

              <div className="md:text-right shrink-0 border-t md:border-t-0 pt-4 md:pt-0 w-full md:w-auto">
                <div className="text-xs font-semibold text-slate-700">{t('programFee')}</div>
                <div className="text-2xl font-black text-slate-900">
                  ₹{course.feeINR.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
                  ✓ {course.availableSeats} seats remaining in current cohort
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
              <button
                onClick={() => onNavigate('course-details', course.id)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('backBtn')} to Course Details</span>
              </button>

              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-md transition-all"
              >
                <span>{t('continueBtn')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STEP 2 ================= */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">{t('step2Heading')}</h2>
              <p className="text-xs text-slate-500 mt-1">
                Help our coordinator evaluate cohort compatibility and academic prerequisites.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t('fullName')}
                </label>
                <input
                  type="text"
                  disabled
                  value={user?.fullName || ''}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-100 text-xs text-slate-600 font-medium"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t('emailAddress')}
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-100 text-xs text-slate-600 font-medium"
                />
              </div>

              {/* Qualification */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t('highestQualification')} *
                </label>
                <select
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:border-brand-500"
                >
                  <option value="Bachelor of Engineering / B.Tech">Bachelor of Engineering / B.Tech</option>
                  <option value="Bachelor of Design / B.Des">Bachelor of Design / B.Des</option>
                  <option value="B.Sc / BCA in Computing">B.Sc / BCA in Computing</option>
                  <option value="Master of Technology / M.Tech">Master of Technology / M.Tech</option>
                  <option value="MCA / M.Sc">MCA / M.Sc</option>
                  <option value="Diploma / Self-Taught Developer">Diploma / Self-Taught Practitioner</option>
                </select>
                {formErrors.qualification && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.qualification}</p>
                )}
              </div>

              {/* Experience Level */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t('workExperience')} *
                </label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:border-brand-500"
                >
                  <option value="Student / Recent Graduate">Student / Recent Graduate</option>
                  <option value="1-3 years">1 – 3 years (Junior / Associate)</option>
                  <option value="3-5 years">3 – 5 years (Mid-level Practitioner)</option>
                  <option value="5+ years">5+ years (Senior / Lead)</option>
                  <option value="Career Switcher">Career Switcher from non-tech domain</option>
                </select>
              </div>

              {/* City / Locality in Bangalore */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t('residentialCity')} *
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Koramangala, Indiranagar, Whitefield, Bengaluru"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                />
                {formErrors.city && <p className="text-xs text-rose-600 mt-1">{formErrors.city}</p>}
              </div>

              {/* Learning Objective Reason */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t('learningGoal')} *
                </label>
                <textarea
                  rows={3}
                  value={learningObjectiveReason}
                  onChange={(e) => setLearningObjectiveReason(e.target.value)}
                  placeholder="Share what skills or projects you hope to achieve through this cohort..."
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                />
                {formErrors.learningObjectiveReason && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.learningObjectiveReason}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
              <button
                onClick={handleBack}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('backBtn')}</span>
              </button>

              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-md transition-all"
              >
                <span>{t('continueBtn')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STEP 3 ================= */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">{t('step3Heading')}</h2>
              <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                <strong>{t('paymentDemoNotice')}</strong>
              </div>
            </div>

            {/* Application Summary Card */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Enrolment Summary
              </div>
              <div className="grid grid-cols-2 gap-2 text-slate-700">
                <div>Program: <strong>{course.title}</strong></div>
                <div>Course Fee: <strong>₹{course.feeINR.toLocaleString('en-IN')}</strong></div>
                <div>Learner: <strong>{user?.fullName}</strong></div>
                <div>Location: <strong>{city}</strong></div>
              </div>
            </div>

            {/* Payment & Sponsorship Mode Selection */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-800">
                Select Enrolment & Fee Processing Method:
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMode === 'demo_scholarship'
                    ? 'border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMode"
                  checked={paymentMode === 'demo_scholarship'}
                  onChange={() => setPaymentMode('demo_scholarship')}
                  className="mt-1 text-brand-600"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Academic Merit Scholarship / Swiggy-Swavlamban Grant</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                      100% Sponsorship
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Full academic tuition fee waiver sponsored by Bengaluru Tech Foundation.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMode === 'demo_upi'
                    ? 'border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMode"
                  checked={paymentMode === 'demo_upi'}
                  onChange={() => setPaymentMode('demo_upi')}
                  className="mt-1 text-brand-600"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    {t('paymentModeUPI')}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Instant QR and VPA payment via Google Pay, PhonePe, Paytm, or NetBanking.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMode === 'demo_card'
                    ? 'border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMode"
                  checked={paymentMode === 'demo_card'}
                  onChange={() => setPaymentMode('demo_card')}
                  className="mt-1 text-brand-600"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    {t('paymentModeCard')}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Corporate learning stipend, employer upskilling sponsorship, or Visa / Mastercard.
                  </p>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
              <button
                onClick={handleBack}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('backBtn')}</span>
              </button>

              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-md transition-all"
              >
                <span>{t('continueBtn')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STEP 4 ================= */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">{t('step4Heading')}</h2>
              <p className="text-xs text-slate-500 mt-1">
                Final review and prerequisite confirmation prior to coordinator queueing.
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-3">
                <div className="font-bold text-slate-900 text-sm">Application Summary:</div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Selected Course:</span>
                  <span className="font-bold text-slate-900">{course.title}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Learner Name:</span>
                  <span className="font-bold text-slate-900">{user?.fullName}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Registered Email:</span>
                  <span className="font-bold text-slate-900">{user?.email}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Payment / Grant Plan:</span>
                  <span className="font-bold text-brand-700 uppercase">{paymentMode.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Bangalore Batch Start:</span>
                  <span className="font-bold text-slate-900">{course.batchStartDate}</span>
                </div>
              </div>

              {/* Prerequisite & Terms Agreement */}
              <div className="p-4 rounded-xl bg-brand-50/50 border border-brand-200">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="w-5 h-5 mt-0.5 text-brand-600 rounded border-slate-300 focus:ring-brand-500"
                  />
                  <span className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {t('termsAgreement')}
                  </span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
              <button
                onClick={handleBack}
                disabled={submitting}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('backBtn')}</span>
              </button>

              <button
                onClick={handleSubmitEnrolment}
                disabled={submitting || !agreeTerms}
                className={`flex items-center gap-2 px-7 py-3 rounded-xl text-xs font-extrabold text-white shadow-md transition-all ${
                  agreeTerms && !submitting
                    ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-95'
                    : 'bg-slate-300 cursor-not-allowed'
                }`}
              >
                {submitting ? (
                  <span>Submitting Enrolment...</span>
                ) : (
                  <>
                    <span>{t('submitEnrolment')}</span>
                    <Check className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ================= STEP 5 ================= */}
        {step === 5 && completedEnrolment && (
          <div className="space-y-6 text-center py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md shadow-emerald-500/20">
              <Check className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                {t('step5Heading')}
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                {t('nextStepsNotice')}
              </p>
            </div>

            {/* Official Confirmation Card */}
            <div className="max-w-md mx-auto p-5 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs text-slate-500">{t('enrolmentIdLabel')}</span>
                <span className="text-sm font-black text-brand-700 tracking-wider">
                  {completedEnrolment.id}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs text-slate-500">{t('applicationStatus')}</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                  {t('statusPendingReview')}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs text-slate-500">Course</span>
                <span className="text-xs font-bold text-slate-900 truncate max-w-[200px]">
                  {completedEnrolment.courseTitle}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Submission Timestamp</span>
                <span className="text-xs font-medium text-slate-700">
                  {new Date(completedEnrolment.enrolledAt).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
              <button
                onClick={() => onNavigate('student-dashboard')}
                className="px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-md transition-all"
              >
                {t('goToStudentDashboard')}
              </button>

              <button
                onClick={() => onNavigate('courses')}
                className="px-6 py-3 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all"
              >
                {t('exploreMoreCourses')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

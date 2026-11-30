import React, { useState, useEffect } from 'react';
import { Course, Enrolment } from '../types';
import { CourseCard } from '../components/course/CourseCard';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import {
  Clock,
  Calendar,
  Users,
  CheckCircle,
  Bookmark,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Award,
  BookOpen,
  User,
  ShieldCheck,
  AlertCircle,
  Share2,
  MapPin,
} from 'lucide-react';

interface CourseDetailsPageProps {
  courseId: string;
  onNavigate: (page: string, param?: string) => void;
  savedCourseIds: string[];
  onToggleSave: (courseId: string) => void;
}

export const CourseDetailsPage: React.FC<CourseDetailsPageProps> = ({
  courseId,
  onNavigate,
  savedCourseIds,
  onToggleSave,
}) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [course, setCourse] = useState<Course | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [userEnrolment, setUserEnrolment] = useState<Enrolment | null>(null);
  const [relatedCourses, setRelatedCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedWeeks, setExpandedWeeks] = useState<{ [key: number]: boolean }>({ 1: true });

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await api.getCourseById(courseId);
        setCourse(data.course);
        setIsSaved(data.isSaved);
        setIsEnrolled(data.isEnrolled);
        setUserEnrolment(data.userEnrolment);
        setRelatedCourses(data.relatedCourses);
      } catch (err: any) {
        setError(err.message || 'Failed to load course details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [courseId]);

  const toggleWeek = (week: number) => {
    setExpandedWeeks(prev => ({ ...prev, [week]: !prev[week] }));
  };

  const handleEnrolClick = () => {
    if (!user) {
      alert('Please log in or register to complete course enrolment.');
      onNavigate('login');
      return;
    }
    if (user.role === 'coordinator') {
      alert('You are logged in as a Course Coordinator. Coordinators cannot enrol in courses.');
      return;
    }
    onNavigate('enrol', courseId);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-600">Loading course curriculum...</p>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-900 mb-2">Course Not Found</h2>
        <p className="text-sm text-slate-500 mb-6">{error || 'This program could not be located.'}</p>
        <button
          onClick={() => onNavigate('courses')}
          className="px-5 py-2.5 bg-brand-600 text-white text-xs font-bold rounded-xl"
        >
          Return to Course Catalog
        </button>
      </div>
    );
  }

  const isLowSeats = course.availableSeats <= 8;

  return (
    <div className="space-y-12 pb-20">
      {/* Top Breadcrumb & Navigation */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <button
            onClick={() => onNavigate('courses')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Courses</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
              Category: {course.category}
            </span>
          </div>
        </div>
      </div>

      {/* Main Hero & Quick Action Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left 2 Cols: Main Info & Overview */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="px-3 py-1 rounded-lg bg-brand-100 text-brand-800 text-xs font-bold">
                  {course.category}
                </span>
                <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                  Level: {course.level}
                </span>
                <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  Bengaluru Live Cohort
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {course.title}
              </h1>

              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                {course.shortDescription}
              </p>
            </div>

            {/* Banner Image */}
            <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden shadow-card border border-slate-200 bg-slate-100">
              <img
                src={course.image}
                alt={course.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Course Overview */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-brand-600" />
                <span>Program Overview</span>
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {course.description}
              </p>
            </div>

            {/* Learning Objectives */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
                <span>What You Will Master</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {course.learningObjectives.map((obj, i) => (
                  <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs font-medium text-slate-800">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Comprehensive Syllabus Accordion */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Weekly Module Syllabus</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Structured progression over {course.durationWeeks} weeks ({course.durationHoursTotal} live instruction & lab hours).
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {course.syllabus.map((item) => {
                  const isExpanded = expandedWeeks[item.week];
                  return (
                    <div
                      key={item.week}
                      className="border border-slate-200 rounded-xl overflow-hidden transition-colors"
                    >
                      <button
                        onClick={() => toggleWeek(item.week)}
                        className="w-full px-5 py-4 text-left font-bold text-slate-900 flex items-center justify-between gap-4 text-sm bg-slate-50/70 hover:bg-slate-100"
                        aria-expanded={isExpanded}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-lg bg-brand-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                            W{item.week}
                          </span>
                          <span className="text-sm font-bold text-slate-900">{item.title}</span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs text-slate-500 font-medium">
                            {item.durationHours} hrs
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-5 py-4 bg-white border-t border-slate-100 text-xs text-slate-600 space-y-2">
                          <div className="font-semibold text-slate-700">Topics & Exercises:</div>
                          <ul className="list-disc list-inside space-y-1 text-slate-600 pl-1">
                            {item.topics.map((t, tidx) => (
                              <li key={tidx}>{t}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Skills Tag Cloud */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-bold text-slate-900">Skills Students Will Learn</h2>
              <div className="flex flex-wrap gap-2 pt-1">
                {course.skillsGained.map((skill, i) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Instructor Profile */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-bold text-slate-900">Lead Faculty & Industry Mentor</h2>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-2">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-md">
                  {course.instructorName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{course.instructorName}</h3>
                  <p className="text-xs font-semibold text-brand-600">{course.instructorRole}</p>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed max-w-xl">
                    {course.instructorBio}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Col: Sticky Enrolment Action Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-28 bg-white rounded-2xl border border-slate-200 shadow-elevation p-6 space-y-6">
              {/* Fee & Seats */}
              <div className="border-b border-slate-100 pb-5">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Total Program Fee
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-slate-900">
                    ₹{course.feeINR.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">all-inclusive</span>
                </div>

                {/* Seat Alert */}
                <div className="mt-4 flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-brand-600" />
                    <span className="text-xs font-bold text-slate-800">Seat Availability</span>
                  </div>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded ${
                      isLowSeats
                        ? 'bg-rose-100 text-rose-800 animate-pulse'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {course.availableSeats} of {course.totalSeats} seats open
                  </span>
                </div>
              </div>

              {/* Program Attributes */}
              <div className="space-y-3 text-xs text-slate-600">
                <div className="flex items-center justify-between py-1 border-b border-slate-50">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Clock className="w-4 h-4" />
                    Duration
                  </span>
                  <span className="font-bold text-slate-900">
                    {course.durationWeeks} Weeks ({course.durationHoursTotal} hrs)
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-50">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Calendar className="w-4 h-4" />
                    Cohort Start Date
                  </span>
                  <span className="font-bold text-slate-900">
                    {new Date(course.batchStartDate).toLocaleDateString('en-IN', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-50">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Award className="w-4 h-4" />
                    Format
                  </span>
                  <span className="font-bold text-slate-900">Hybrid (Bangalore Campus + Live)</span>
                </div>
              </div>

              {/* Primary Action Button */}
              <div>
                {isEnrolled ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                    <div className="flex items-center justify-center gap-1.5 text-emerald-800 font-bold text-sm">
                      <CheckCircle className="w-5 h-5 text-emerald-600" />
                      <span>Enrolled In This Course</span>
                    </div>
                    <p className="text-xs text-emerald-700">
                      Status: <strong>{userEnrolment?.status.toUpperCase()}</strong>
                    </p>
                    <button
                      onClick={() => onNavigate('student-dashboard')}
                      className="w-full mt-2 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm"
                    >
                      Track in Student Dashboard
                    </button>
                  </div>
                ) : course.availableSeats <= 0 ? (
                  <div className="p-4 rounded-xl bg-slate-100 text-center text-xs font-bold text-slate-500">
                    Batch Full - Next Cohort Opens Soon
                  </div>
                ) : (
                  <button
                    onClick={handleEnrolClick}
                    className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-extrabold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <span>Enrol Now (2-Minute Process)</span>
                  </button>
                )}

                {/* Bookmark Button */}
                {user?.role !== 'coordinator' && (
                  <button
                    onClick={() => onToggleSave(course.id)}
                    className="w-full mt-2 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
                    <span>{isSaved ? 'Bookmarked in Saved Courses' : 'Save for Later'}</span>
                  </button>
                )}
              </div>

              {/* Trust Badges */}
              <div className="pt-2 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Verified Bangalore Academic Board Syllabus</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  <span>No Spam Calls & Transparent Admissions</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Courses */}
        {relatedCourses.length > 0 && (
          <div className="mt-20 pt-10 border-t border-slate-200">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              Similar {course.category} Programs
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedCourses.map((rel) => (
                <CourseCard
                  key={rel.id}
                  course={rel}
                  isSaved={savedCourseIds.includes(rel.id)}
                  onToggleSave={onToggleSave}
                  onViewDetails={(id) => onNavigate('course-details', id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

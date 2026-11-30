import React, { useState } from 'react';
import { Course } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Clock, Calendar, Users, Bookmark, ArrowRight, Check } from 'lucide-react';

interface CourseCardProps {
  course: Course;
  isSaved?: boolean;
  onToggleSave?: (courseId: string) => void;
  onViewDetails: (courseId: string) => void;
  onEnrolClick?: (courseId: string) => void;
  isEnrolled?: boolean;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  isSaved = false,
  onToggleSave,
  onViewDetails,
  onEnrolClick,
  isEnrolled = false,
}) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      alert('Please log in or switch to a student account to save courses.');
      return;
    }
    if (onToggleSave) {
      setSaving(true);
      await onToggleSave(course.id);
      setSaving(false);
    }
  };

  const levelColor = {
    Beginner: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Intermediate: 'bg-brand-50 text-brand-700 border-brand-200',
    Advanced: 'bg-purple-50 text-purple-700 border-purple-200',
  }[course.level] || 'bg-slate-100 text-slate-700 border-slate-200';

  const isLowSeats = course.availableSeats <= 8;

  return (
    <div
      onClick={() => onViewDetails(course.id)}
      className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-elevation hover:border-brand-300 transition-all duration-200 overflow-hidden flex flex-col cursor-pointer"
    >
      {/* Thumbnail Header */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
        <img
          src={course.image}
          alt={course.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white/95 text-slate-800 shadow-sm backdrop-blur-sm">
            {course.category}
          </span>

          {user?.role !== 'coordinator' && (
            <button
              onClick={handleSave}
              disabled={saving}
              className={`p-2 rounded-full backdrop-blur-md shadow-sm transition-transform active:scale-90 ${
                isSaved
                  ? 'bg-rose-500 text-white'
                  : 'bg-white/90 text-slate-700 hover:bg-white hover:text-rose-500'
              }`}
              title={isSaved ? t('savedCourse') : t('saveCourse')}
              aria-label={isSaved ? 'Remove from saved' : 'Save course'}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
            </button>
          )}
        </div>

        {/* Level and Seats Badge at Bottom of Thumbnail */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
          <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${levelColor} bg-white/95`}>
            {course.level}
          </span>

          <span
            className={`flex items-center gap-1 px-2 py-0.5 rounded font-medium text-[11px] ${
              isLowSeats
                ? 'bg-rose-500/90 text-white font-bold animate-pulse'
                : 'bg-slate-900/80 text-slate-200'
            }`}
          >
            <Users className="w-3 h-3" />
            {course.availableSeats} {t('seatsLeft')}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-slate-900 text-base group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug">
            {course.title}
          </h3>

          <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {course.shortDescription}
          </p>

          {/* Quick Metrics */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {course.durationWeeks} {t('weeks')} ({course.durationHoursTotal} {t('hours')})
            </span>
            <span className="flex items-center gap-1 font-medium text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Batch: {new Date(course.batchStartDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
            </span>
          </div>

          {/* Key Skills Tags */}
          <div className="mt-3 flex flex-wrap gap-1">
            {course.skillsGained.slice(0, 3).map((skill, i) => (
              <span key={i} className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                {skill}
              </span>
            ))}
            {course.skillsGained.length > 3 && (
              <span className="text-[10px] text-slate-400 font-medium px-1">
                +{course.skillsGained.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Pricing and Action Footer */}
        <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-semibold text-slate-700 uppercase tracking-wider">Course Fee</div>
            <div className="text-lg font-black text-slate-900">
              ₹{course.feeINR.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isEnrolled ? (
              <span className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                <Check className="w-3.5 h-3.5" />
                Enrolled
              </span>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewDetails(course.id);
                }}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 rounded-lg transition-colors group-hover:bg-brand-600 group-hover:text-white"
              >
                <span>{t('viewDetails')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

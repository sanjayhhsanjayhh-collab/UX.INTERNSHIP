import React, { useState, useMemo } from 'react';
import { Course } from '../types';
import { CourseCard } from '../components/course/CourseCard';
import { CourseFilter } from '../components/course/CourseFilter';
import { useLanguage } from '../context/LanguageContext';
import { BookOpen, SearchX, Globe, Sparkles, AlertCircle } from 'lucide-react';

interface CourseListingPageProps {
  onNavigate: (page: string, param?: string) => void;
  courses: Course[];
  savedCourseIds: string[];
  onToggleSave: (courseId: string) => void;
  initialSearch?: string;
}

export const CourseListingPage: React.FC<CourseListingPageProps> = ({
  onNavigate,
  courses,
  savedCourseIds,
  onToggleSave,
  initialSearch = '',
}) => {
  const { language, setLanguage, t } = useLanguage();

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [duration, setDuration] = useState('All');
  const [sort, setSort] = useState('newest');

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    courses.forEach(c => set.add(c.category));
    return Array.from(set);
  }, [courses]);

  // Client-side filtering & sorting
  const filteredCourses = useMemo(() => {
    let result = courses.filter(c => c.isPublished);

    // Search term
    if (search.trim()) {
      const term = search.trim().toLowerCase();
      result = result.filter(
        c =>
          c.title.toLowerCase().includes(term) ||
          c.shortDescription.toLowerCase().includes(term) ||
          c.category.toLowerCase().includes(term) ||
          c.skillsGained.some(s => s.toLowerCase().includes(term)) ||
          c.instructorName.toLowerCase().includes(term)
      );
    }

    // Category
    if (category !== 'All') {
      result = result.filter(c => c.category.toLowerCase() === category.toLowerCase());
    }

    // Level
    if (level !== 'All') {
      result = result.filter(c => c.level.toLowerCase() === level.toLowerCase());
    }

    // Duration
    if (duration !== 'All') {
      if (duration === 'under_12') {
        result = result.filter(c => c.durationWeeks < 12);
      } else if (duration === '12_to_16') {
        result = result.filter(c => c.durationWeeks >= 12 && c.durationWeeks <= 16);
      } else if (duration === 'over_16') {
        result = result.filter(c => c.durationWeeks > 16);
      }
    }

    // Sorting
    if (sort === 'price_asc') {
      result.sort((a, b) => a.feeINR - b.feeINR);
    } else if (sort === 'price_desc') {
      result.sort((a, b) => b.feeINR - a.feeINR);
    } else if (sort === 'duration_asc') {
      result.sort((a, b) => a.durationWeeks - b.durationWeeks);
    } else if (sort === 'duration_desc') {
      result.sort((a, b) => b.durationWeeks - a.durationWeeks);
    } else if (sort === 'newest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  }, [courses, search, category, level, duration, sort]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setLevel('All');
    setDuration('All');
    setSort('newest');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header with Language Switcher callout */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-8 mb-8 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-brand-100 text-brand-800 text-xs font-bold uppercase tracking-wider">
              Bengaluru Tech Programs
            </span>
            {language === 'hi' && (
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-xs font-semibold">
                हिन्दी संस्करण सक्रिय
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {t('courseListingTitle')}
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-relaxed">
            {t('courseListingSubtitle')}
          </p>
        </div>

        {/* Quick Language Toggle specifically for this page requirement */}
        <div className="flex items-center gap-2 self-start md:self-auto bg-slate-100 p-1.5 rounded-xl border border-slate-200">
          <Globe className="w-4 h-4 text-slate-500 ml-1.5" />
          <button
            onClick={() => setLanguage('en')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              language === 'en'
                ? 'bg-white text-brand-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            English
          </button>
          <button
            onClick={() => setLanguage('hi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              language === 'hi'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            हिन्दी (Hindi)
          </button>
        </div>
      </div>

      {/* Filter Component */}
      <CourseFilter
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        level={level}
        onLevelChange={setLevel}
        duration={duration}
        onDurationChange={setDuration}
        sort={sort}
        onSortChange={setSort}
        onReset={handleResetFilters}
        categories={categories}
        totalResults={filteredCourses.length}
      />

      {/* Course Grid or Empty State */}
      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              isSaved={savedCourseIds.includes(course.id)}
              onToggleSave={onToggleSave}
              onViewDetails={(id) => onNavigate('course-details', id)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center max-w-xl mx-auto my-12">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <SearchX className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">
            {t('noCoursesFound')}
          </h3>
          <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto">
            {t('noCoursesSub')}
          </p>
          <button
            onClick={handleResetFilters}
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
          >
            {t('clearFilters')}
          </button>
        </div>
      )}
    </div>
  );
};

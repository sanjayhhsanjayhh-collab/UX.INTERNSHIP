import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Search, Filter, X, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

interface CourseFilterProps {
  search: string;
  onSearchChange: (val: string) => void;
  category: string;
  onCategoryChange: (val: string) => void;
  level: string;
  onLevelChange: (val: string) => void;
  duration: string;
  onDurationChange: (val: string) => void;
  sort: string;
  onSortChange: (val: string) => void;
  onReset: () => void;
  categories: string[];
  totalResults: number;
}

export const CourseFilter: React.FC<CourseFilterProps> = ({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  level,
  onLevelChange,
  duration,
  onDurationChange,
  sort,
  onSortChange,
  onReset,
  categories,
  totalResults,
}) => {
  const { t } = useLanguage();

  const isFiltered =
    search.trim() !== '' ||
    category !== 'All' ||
    level !== 'All' ||
    duration !== 'All' ||
    sort !== 'newest';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 mb-8">
      {/* Top Search Bar */}
      <div className="relative mb-4">
        <label htmlFor="course-search-input" className="sr-only">
          {t('searchPlaceholder')}
        </label>
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search className="w-5 h-5" />
        </div>
        <input
          id="course-search-input"
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="w-full pl-11 pr-10 py-3 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 text-sm text-slate-900 placeholder:text-slate-400 font-medium transition-all"
        />
        {search && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700"
            aria-label="Clear search query"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter Dropdowns Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Category Filter */}
        <div>
          <label htmlFor="filter-category" className="block text-xs font-bold text-slate-700 mb-1">
            {t('categoryLabel')}
          </label>
          <select
            id="filter-category"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full py-2 px-3 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors"
          >
            <option value="All">{t('allCategories')}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Level Filter */}
        <div>
          <label htmlFor="filter-level" className="block text-xs font-bold text-slate-700 mb-1">
            {t('levelLabel')}
          </label>
          <select
            id="filter-level"
            value={level}
            onChange={(e) => onLevelChange(e.target.value)}
            className="w-full py-2 px-3 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors"
          >
            <option value="All">{t('allLevels')}</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        {/* Duration Filter */}
        <div>
          <label htmlFor="filter-duration" className="block text-xs font-bold text-slate-700 mb-1">
            {t('durationLabel')}
          </label>
          <select
            id="filter-duration"
            value={duration}
            onChange={(e) => onDurationChange(e.target.value)}
            className="w-full py-2 px-3 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors"
          >
            <option value="All">{t('allDurations')}</option>
            <option value="under_12">{t('durationUnder12')}</option>
            <option value="12_to_16">{t('duration12to16')}</option>
            <option value="over_16">{t('durationOver16')}</option>
          </select>
        </div>

        {/* Sort Filter */}
        <div>
          <label htmlFor="filter-sort" className="block text-xs font-bold text-slate-700 mb-1">
            {t('sortByLabel')}
          </label>
          <select
            id="filter-sort"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full py-2 px-3 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 bg-slate-50 focus:bg-white focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors"
          >
            <option value="newest">{t('sortNewest')}</option>
            <option value="price_asc">{t('sortPriceAsc')}</option>
            <option value="price_desc">{t('sortPriceDesc')}</option>
            <option value="duration_asc">{t('sortDurationAsc')}</option>
            <option value="duration_desc">{t('sortDurationDesc')}</option>
          </select>
        </div>
      </div>

      {/* Filter Status Summary & Clear Button */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-2">
        <div>
          <span className="font-semibold text-slate-900">{totalResults}</span> {t('coursesFound')}
          {isFiltered && (
            <span className="ml-2 text-brand-600 font-medium">
              (Filtered results active)
            </span>
          )}
        </div>

        {isFiltered && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline"
          >
            <X className="w-3.5 h-3.5" />
            <span>{t('clearFilters')}</span>
          </button>
        )}
      </div>
    </div>
  );
};

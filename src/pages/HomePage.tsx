import React, { useState } from 'react';
import { Course } from '../types';
import { CourseCard } from '../components/course/CourseCard';
import { useLanguage } from '../context/LanguageContext';
import {
  Search,
  Sparkles,
  ArrowRight,
  CheckCircle,
  Users,
  Compass,
  Laptop,
  Code,
  Shield,
  Layers,
  Award,
  ChevronDown,
  Quote,
  Star,
  MapPin,
  Clock,
  Briefcase,
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: string, param?: string) => void;
  courses: Course[];
  savedCourseIds: string[];
  onToggleSave: (courseId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  courses,
  savedCourseIds,
  onToggleSave,
}) => {
  const { t } = useLanguage();
  const [homeSearch, setHomeSearch] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('courses', homeSearch);
  };

  const featuredCourses = courses.filter(c => c.isPublished).slice(0, 3);

  const categories = [
    { name: 'Full Stack', count: '4 Programs', icon: Code, color: 'bg-blue-50 text-brand-600' },
    { name: 'Data & AI', count: '3 Programs', icon: Sparkles, color: 'bg-emerald-50 text-emerald-600' },
    { name: 'Cloud & DevOps', count: '3 Programs', icon: Laptop, color: 'bg-purple-50 text-purple-600' },
    { name: 'Product & Design', count: '2 Programs', icon: Layers, color: 'bg-amber-50 text-amber-600' },
    { name: 'Cyber Security', count: '2 Programs', icon: Shield, color: 'bg-rose-50 text-rose-600' },
  ];

  const faqs = [
    {
      q: 'Why was SkillBridge redesign initiated?',
      a: 'Research showed that over 58% of learners and coordinators dropped off during discovery and enrolment due to cluttered forms, unclear fee structures, and disjointed coordination. SkillBridge addresses this with transparent 5-step enrolment, live seat transparency, and integrated coordinator approval workflows.',
    },
    {
      q: 'Where are the courses conducted?',
      a: 'SkillBridge programs are delivered in an interactive hybrid format designed for Bangalore technology professionals, featuring live weekend sessions, weekday lab hours, and campus workshops at our Indiranagar learning center.',
    },
    {
      q: 'What financial aid and payment options are available?',
      a: 'SkillBridge offers flexible payment arrangements including 100% Merit Upskilling Scholarships, corporate employer sponsorships, instant UPI, and flexible EMI card plans so financial barriers never hinder career growth.',
    },
    {
      q: 'How does the course coordinator review applications?',
      a: 'Coordinators have a dedicated management portal to view incoming applications, examine student background and city locality, approve or reject enrolments with custom notes, and monitor batch capacity in real time.',
    },
  ];

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/70 via-white to-slate-50 pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-100/80 border border-brand-200 text-brand-800 text-xs font-semibold shadow-subtle">
              <MapPin className="w-3.5 h-3.5 text-brand-600" />
              <span>Bengaluru's Premier Online Upskilling Academy</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Master Tech & Design Skills That Drive{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-brand-800">
                Real Career Outcomes
              </span>
            </h1>

            {/* Problem-Solution Subheading */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
              Designed to solve high drop-off rates with a transparent, frictionless 5-step enrolment experience. Learn from Bangalore industry leaders with practical capstones and verifiable milestones.
            </p>

            {/* Course Search Bar */}
            <form onSubmit={handleSearchSubmit} className="pt-2 max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-2 p-2 bg-white rounded-2xl shadow-elevation border border-slate-200">
                <div className="relative flex-1 flex items-center">
                  <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
                  <input
                    type="text"
                    value={homeSearch}
                    onChange={(e) => setHomeSearch(e.target.value)}
                    placeholder="Search AI, Full Stack, UI/UX, Cloud, Kubernetes..."
                    className="w-full pl-3 pr-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-semibold text-sm rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Quick Proof Metrics */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-slate-700 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>Zero Hidden Fees</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>2-Minute Enrolment Flow</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>Real Bangalore Faculty Mentors</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>WCAG 2.1 AA Accessible & Hindi Ready</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-1">
              Curated Upskilling Tracks
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Featured Programs in Bangalore Tech
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-xl">
              High-intensity weekend and evening cohorts led by senior tech architects from Bangalore's leading startups and enterprises.
            </p>
          </div>

          <button
            onClick={() => onNavigate('courses')}
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-700 hover:underline"
          >
            <span>View All Programs ({courses.length})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              isSaved={savedCourseIds.includes(course.id)}
              onToggleSave={onToggleSave}
              onViewDetails={(id) => onNavigate('course-details', id)}
            />
          ))}
        </div>
      </section>

      {/* Course Categories Grid */}
      <section className="bg-slate-50 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Explore High-Growth Domains
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Browse curriculums tailored specifically for the Bangalore software engineering and design job market.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <div
                  key={idx}
                  onClick={() => onNavigate('courses', cat.name)}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-400 hover:shadow-card transition-all cursor-pointer group text-center flex flex-col items-center justify-center"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform ${cat.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-brand-600 transition-colors">
                    {cat.name}
                  </h3>
                  <span className="text-xs text-slate-700 mt-1 font-medium">{cat.count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works (Addressing the Drop-off Problem) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-3">
            Redesigned For Zero Drop-Off
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            How SkillBridge Works
          </h2>
          <p className="mt-3 text-base text-slate-600">
            We removed dead ends, obscure fee structures, and endless paperwork. Enrol with confidence in 3 easy stages.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Step 1 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm relative">
            <div className="w-12 h-12 rounded-xl bg-brand-600 text-white font-black text-lg flex items-center justify-center mb-6 shadow-md shadow-brand-500/20">
              1
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Transparent Course Discovery</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Filter by syllabus depth, batch start dates, and clear INR pricing without gated phone-number walls or unexpected hidden costs.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm relative">
            <div className="w-12 h-12 rounded-xl bg-brand-600 text-white font-black text-lg flex items-center justify-center mb-6 shadow-md shadow-brand-500/20">
              2
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Streamlined 5-Step Enrolment</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Submit your background in under 2 minutes. Instant validation, live seat hold, and transparent review tracking prevent user drop-off.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm relative">
            <div className="w-12 h-12 rounded-xl bg-brand-600 text-white font-black text-lg flex items-center justify-center mb-6 shadow-md shadow-brand-500/20">
              3
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Integrated Coordinator Approval</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Course coordinators verify cohort qualifications swiftly. Track approved status and access live class schedules directly in your dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-slate-900 text-white py-20 rounded-3xl mx-4 sm:mx-6 lg:mx-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight">
              Why Bangalore Engineers & Designers Choose SkillBridge
            </h2>
            <p className="mt-3 text-slate-400 text-sm">
              Grounded in practical engineering and ethical design principles.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-brand-500/20 text-brand-400 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Bangalore Startup & Big-Tech Faculty</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Learn directly from practitioners who build software scaled across millions of users daily in Bengaluru's tech corridor.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Code className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Production-Grade Capstones</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Build real-world portfolios with production Git repositories, CI/CD automated deployment, and Figma design tokens.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Transparent Academic Records</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Real milestone tracking, attendance verification, and authenticated digital certificates signed by program directors.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Student Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-2">
            Learner Stories
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900">
            Real Feedback from Bengaluru Learners
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-slate-700 italic leading-relaxed">
                "On competitor portals, I was bombarded with 10 sales calls after clicking one syllabus link. SkillBridge let me inspect the exact weekly modules, see available seats, and enrol in 2 minutes."
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-sm">
                PS
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">Priya Sharma</div>
                <div className="text-xs text-slate-500">Associate UX Designer, Koramangala</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-slate-700 italic leading-relaxed">
                "The Cloud & DevOps curriculum matches what senior platform teams in Whitefield actually look for. The coordinator verified my prerequisites within 12 hours."
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-sm">
                RK
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">Rajesh Kumar</div>
                <div className="text-xs text-slate-500">Software Engineer, Whitefield</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-slate-700 italic leading-relaxed">
                "The low-vision accessibility mode and Hindi translation support are incredible. It shows SkillBridge genuinely cares about inclusive tech education."
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center text-sm">
                MN
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">Meera Nair</div>
                <div className="text-xs text-slate-500">Data Analyst, HSR Layout</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Everything you need to know about enrolment, batch timings, and the portal.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-subtle transition-all"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left font-bold text-slate-900 flex items-center justify-between gap-4 text-sm hover:bg-slate-50"
                  aria-expanded={isOpen}
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-brand-800 rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to Accelerate Your Career?
            </h2>
            <p className="text-brand-100 text-sm leading-relaxed">
              Explore open cohorts, compare syllabi, and experience frictionless enrolment today.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('courses')}
              className="px-6 py-3.5 bg-white text-brand-700 hover:bg-brand-50 active:bg-brand-100 rounded-xl font-bold text-sm shadow-md transition-all flex items-center gap-2"
            >
              <span>Explore All Courses</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('research')}
              className="px-6 py-3.5 bg-brand-800/80 hover:bg-brand-900 border border-brand-500 text-white rounded-xl font-bold text-sm transition-all"
            >
              View UX Research
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

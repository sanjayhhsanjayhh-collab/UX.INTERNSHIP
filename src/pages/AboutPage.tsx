import React from 'react';
import { BookOpen, MapPin, Award, Users, CheckCircle, Shield } from 'lucide-react';

interface AboutPageProps {
  onNavigate: (page: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold">
          <MapPin className="w-3.5 h-3.5" />
          <span>Indiranagar 100ft Road, Bengaluru, Karnataka</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          About SkillBridge Bengaluru
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Founded as an independent Bangalore-based online and hybrid upskilling academy, SkillBridge bridges the critical divide between textbook theory and high-scale production systems.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Zero-Hype Academic Integrity</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            We reject predatory placement guarantees or hidden pricing walls. Every program syllabus, duration, fee, and prerequisite is publicly listed and verifiable upfront.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Bangalore Industry Mentors</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Instruction is led exclusively by practicing tech leads, design architects, and staff engineers working across Bengaluru's vibrant tech corridor.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Accessible & Inclusive</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Engineered according to WCAG 2.1 AA specifications with specialized low-vision high-contrast modes and bilingual English/Hindi course navigation.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 space-y-4">
        <h2 className="text-xl font-bold text-slate-900">The Problem We Solved</h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Through exhaustive qualitative interviews and competitive heuristic evaluations across the Indian ed-tech space, our research revealed that over <strong>58% of prospective learners dropped off</strong> before completing enrolment. The primary reasons were aggressive sales spam walls, opaque syllabus details, ambiguous pricing, and overly lengthy enrolment steps. SkillBridge addresses every one of these pain points with a radical commitment to UX simplicity.
        </p>
        <button
          onClick={() => onNavigate('research')}
          className="px-5 py-2.5 bg-brand-600 text-white text-xs font-bold rounded-xl shadow-sm hover:bg-brand-700 transition-all"
        >
          Explore Our Complete UX Research & Usability Testing Study
        </button>
      </div>
    </div>
  );
};

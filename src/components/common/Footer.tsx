import React from 'react';
import { BookOpen, MapPin, Phone, Mail, Award, Shield, CheckCircle, Heart } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1">
                  Skill<span className="text-brand-400">Bridge</span>
                </span>
                <span className="block text-[10px] font-semibold text-slate-400 tracking-wider uppercase">
                  Bengaluru Upskilling Academy
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Empowering technology professionals, design thinkers, and career switchers across India's Silicon Valley. Built with research-backed UX architecture to eliminate learner drop-offs.
            </p>

            <div className="space-y-2 text-xs text-slate-400 pt-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Indiranagar 100ft Road, Bengaluru, Karnataka 560038</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-400 shrink-0" />
                <span>admissions@skillbridge.in</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-brand-400 shrink-0" />
                <span>+91 80 4920 1800</span>
              </div>
            </div>
          </div>

          {/* Programs */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Upskilling Programs</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => onNavigate('courses')} className="hover:text-white transition-colors text-left">
                  AI & Full Stack Engineering
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('courses')} className="hover:text-white transition-colors text-left">
                  UI/UX & Product Design
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('courses')} className="hover:text-white transition-colors text-left">
                  Cloud DevOps & Kubernetes
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('courses')} className="hover:text-white transition-colors text-left">
                  Modern Data Engineering
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('courses')} className="hover:text-white transition-colors text-left">
                  Cyber Security Defense
                </button>
              </li>
            </ul>
          </div>

          {/* Quick Portals */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Platform Portals</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => onNavigate('student-dashboard')} className="hover:text-white transition-colors text-left">
                  Student Enrolment Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('coordinator-dashboard')} className="hover:text-white transition-colors text-left">
                  Course Coordinator Portal
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('research')} className="hover:text-white transition-colors text-left text-brand-400 font-semibold">
                  UX Research & Usability Hub
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-white transition-colors text-left">
                  About Bengaluru Campus
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-white transition-colors text-left">
                  Admissions Office & FAQ
                </button>
              </li>
            </ul>
          </div>

          {/* Standards & Trust */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Academic Integrity</h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Industry-aligned syllabus updated quarterly for Bangalore tech requirements</span>
              </div>
              <div className="flex items-start gap-2">
                <Shield className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                <span>Zero fake guarantees. Real mentor-led capstones and transparent fees</span>
              </div>
              <div className="flex items-start gap-2">
                <Award className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>WCAG 2.1 AA accessible with Hindi regional language support</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} SkillBridge Academy Pvt Ltd. All rights reserved. Bangalore, Karnataka.</p>
          <div className="flex items-center gap-6">
            <button onClick={() => onNavigate('research')} className="hover:text-slate-300">
              Heuristic Audit & Research
            </button>
            <button onClick={() => onNavigate('contact')} className="hover:text-slate-300">
              Accessibility Statement
            </button>
            <button onClick={() => onNavigate('about')} className="hover:text-slate-300">
              Privacy Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

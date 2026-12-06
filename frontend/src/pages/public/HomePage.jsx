import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import {
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlineClipboardList,
  HiOutlineDocumentText,
  HiOutlineCalendar,
  HiOutlineLightningBolt,
  HiOutlineShieldCheck,
  HiArrowRight,
} from 'react-icons/hi';
import { FaGraduationCap } from 'react-icons/fa';

const HomePage = () => {
  const { isAuthenticated, user } = useAuth();

  const features = [
    {
      icon: HiOutlineBookOpen,
      title: 'Course & Batch System',
      description: 'Organize multi-stream CDAC courses, batch schedules, module orders, and faculty lectures with ease.',
    },
    {
      icon: HiOutlineDocumentText,
      title: 'Study Materials & Links',
      description: 'Access curated module lecture notes, PDFs, recorded video links, and external learning resources.',
    },
    {
      icon: HiOutlineClipboardList,
      title: 'Assignments & Submissions',
      description: 'Track due dates, upload lab assignment files directly, review statuses, and handle resubmissions seamlessly.',
    },
    {
      icon: HiOutlineCalendar,
      title: 'Interactive Schedules',
      description: 'Check comprehensive 6-month roadmap documents and module-specific timetable images at any time.',
    },
    {
      icon: HiOutlineLightningBolt,
      title: 'Personal Study Notes',
      description: 'Keep your personal lab findings, revision points, and code snippets linked to specific course modules.',
    },
    {
      icon: HiOutlineShieldCheck,
      title: 'Role-Based Dashboards',
      description: 'Dedicated portals for Students and Administrators with secure JWT authentication and granular controls.',
    },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-28 lg:pb-32 bg-gradient-to-b from-primary-50/50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-950 border-b border-slate-200/60 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-100 text-primary-800 dark:bg-primary-950/80 dark:text-primary-300 text-xs font-semibold uppercase tracking-wider mb-8">
            <FaGraduationCap className="h-4 w-4" /> CDAC WPT Mini Project
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-tight">
            Streamlined Learning Management for <span className="text-primary-600 dark:text-primary-400">CDAC Aspirants</span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            OrbitX is your unified education portal for courses, lab assignments, study materials, module timetables, and personal revision notes.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            {isAuthenticated ? (
              <Link to={user?.user_type === 'admin' ? '/admin' : '/student'}>
                <Button size="lg" icon={HiArrowRight}>
                  Open Your Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/register">
                  <Button size="lg" icon={HiArrowRight}>
                    Get Started Free
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="outline" size="lg">
                    Sign In to Portal
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Stats Counter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 text-center shadow-sm">
            <p className="text-3xl font-extrabold text-primary-600 dark:text-primary-400">12</p>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">Core Modules</p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 text-center shadow-sm">
            <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">100%</p>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">REST API Integrated</p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 text-center shadow-sm">
            <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">JWT</p>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">Role Security</p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 text-center shadow-sm">
            <p className="text-3xl font-extrabold text-amber-600 dark:text-amber-400">Multer</p>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">File Storage</p>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400 mb-2">
            Features & Capabilities
          </h2>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight sm:text-4xl">
            Everything you need for an immersive CDAC experience
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Card key={idx} className="hover:-translate-y-1 transition-transform">
                <div className="h-12 w-12 rounded-xl bg-primary-100 dark:bg-primary-950/80 text-primary-600 dark:text-primary-400 flex items-center justify-center mb-5">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-primary-700 via-indigo-700 to-slate-900 p-8 sm:p-14 text-white shadow-xl relative overflow-hidden">
          <div className="max-w-2xl relative z-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to elevate your CDAC training?
            </h2>
            <p className="mt-4 text-primary-100 text-sm sm:text-base leading-relaxed">
              Join OrbitX today. Access all curriculum handouts, assignments, and timetable schedules from any device.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/register">
                <Button variant="secondary" size="lg">
                  Create Student Account
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="ghost" size="lg" className="text-white hover:bg-white/10">
                  Read About Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

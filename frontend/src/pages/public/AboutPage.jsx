import React from 'react';
import Card from '../../components/common/Card';
import { FaGraduationCap } from 'react-icons/fa';
import { HiOutlineCheckCircle, HiOutlineServer, HiOutlineChip, HiOutlineDatabase } from 'react-icons/hi';

const AboutPage = () => {
  const techStack = [
    { title: 'Frontend Architecture', desc: 'React.js 19 with Vite, Tailwind CSS, Context API, React Router DOM, and Axios' },
    { title: 'Backend REST API', desc: 'Node.js with Express.js, ES Modules, JWT Authentication, and Multer file uploads' },
    { title: 'Database Engine', desc: 'MySQL with mysql2/promise, connection pooling, and 12 relational entity tables' },
    { title: 'Design Philosophy', desc: 'Clean SaaS-inspired UI/UX, responsive layouts, accessible contrast, and native dark mode' },
  ];

  const objectives = [
    'Centralized access to CDAC course materials, handouts, and external reference links.',
    'Transparent submission workflow for practical assignments with resubmission support.',
    '6-Month curriculum roadmaps and module timetables accessible 24/7.',
    'Personal module-specific revision notes directly associated with student accounts.',
    'Full administrative control over courses, batches, modules, learning materials, and students.',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-100 dark:bg-primary-950/80 text-primary-800 dark:text-primary-300 text-xs font-semibold uppercase tracking-wider mb-4">
          <FaGraduationCap className="h-4 w-4" /> Academic Overview
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          About OrbitX & CDAC WPT Mini Project
        </h1>
        <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          OrbitX is an end-to-end Learning Management Platform conceived and engineered as a CDAC Web-based Post-Graduate Training (WPT) mini-project.
        </p>
      </div>

      {/* Main Narrative Card */}
      <Card className="shadow-md">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
          Project Background & Purpose
        </h2>
        <div className="space-y-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <p>
            During fast-paced CDAC diploma courses, students engage with dozens of programming technologies, distributed across daily lectures, hands-on lab sessions, and weekly assignments. Managing scattered links, timetable PDF updates, code snippets, and lab deliverables frequently leads to information overload.
          </p>
          <p>
            OrbitX was developed to resolve this problem through an integrated, professional web platform. Students can track their enrolled batches, download lecture resources, submit assignments with instant file handling, organize their personal notes by module, and view the latest schedule documents.
          </p>
        </div>
      </Card>

      {/* Technical Highlights */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">
          Technology Stack & Architectural Overview
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {techStack.map((tech, idx) => (
            <Card key={idx} className="border-l-4 border-l-primary-500">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                {tech.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {tech.desc}
              </p>
            </Card>
          ))}
        </div>
      </div>

      {/* Objectives List */}
      <Card>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
          Core Project Objectives
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {objectives.map((obj, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <HiOutlineCheckCircle className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <span className="text-sm text-slate-700 dark:text-slate-300 leading-normal">{obj}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AboutPage;

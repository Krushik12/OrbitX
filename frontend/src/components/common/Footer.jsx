import React from 'react';
import { Link } from 'react-router-dom';
import { FaGraduationCap } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 py-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 flex items-center justify-center text-white">
                <FaGraduationCap className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Orbit<span className="text-primary-600 dark:text-primary-400">X</span>
              </span>
            </Link>
            <p className="mt-3 text-sm max-w-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              CDAC Web-based Post-Graduate Training (WPT) learning management platform. Streamline your courses, batch assignments, study modules, notes, and schedules in one integrated portal.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100 mb-3">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  About CDAC
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Project Details */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100 mb-3">
              CDAC Project
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Designed & Developed for CDAC Advanced Computing Training. Demonstrating full-stack React.js + Node.js + MySQL integration with clean SaaS aesthetics.
            </p>
            <div className="mt-3 text-xs font-mono bg-slate-100 dark:bg-slate-800 p-2 rounded border border-slate-200 dark:border-slate-700">
              Version 1.0.0 (Production Ready)
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} OrbitX – CDAC Learning Management Platform. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Built with React, Express, MySQL & Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

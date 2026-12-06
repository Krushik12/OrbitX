import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HiOutlineHome,
  HiOutlineBookOpen,
  HiOutlineCollection,
  HiOutlineLink,
  HiOutlineDocumentText,
  HiOutlineClipboardList,
  HiOutlineUpload,
  HiOutlinePencilAlt,
  HiOutlineCalendar,
  HiOutlineUserCircle,
  HiOutlineUsers,
  HiOutlineFolder,
  HiOutlineLogout,
  HiX,
} from 'react-icons/hi';
import { FaGraduationCap } from 'react-icons/fa';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const studentLinks = [
    { name: 'Dashboard', path: '/student', icon: HiOutlineHome, end: true },
    { name: 'My Courses', path: '/student/courses', icon: HiOutlineBookOpen },
    { name: 'Modules', path: '/student/modules', icon: HiOutlineCollection },
    { name: 'Learning Links', path: '/student/learning-links', icon: HiOutlineLink },
    { name: 'Study Materials', path: '/student/materials', icon: HiOutlineFolder },
    { name: 'Assignments', path: '/student/assignments', icon: HiOutlineClipboardList },
    { name: 'My Submissions', path: '/student/submissions', icon: HiOutlineUpload },
    { name: 'My Notes', path: '/student/notes', icon: HiOutlinePencilAlt },
    { name: 'Course Schedule', path: '/student/schedule', icon: HiOutlineCalendar },
    { name: 'My Profile', path: '/student/profile', icon: HiOutlineUserCircle },
  ];

  const adminLinks = [
    { name: 'Dashboard Overview', path: '/admin', icon: HiOutlineHome, end: true },
    { name: 'Manage Courses', path: '/admin/courses', icon: HiOutlineBookOpen },
    { name: 'Manage Batches', path: '/admin/batches', icon: HiOutlineUsers },
    { name: 'Manage Modules', path: '/admin/modules', icon: HiOutlineCollection },
    { name: 'Manage Resources', path: '/admin/resources', icon: HiOutlineFolder },
    { name: 'Manage Assignments', path: '/admin/assignments', icon: HiOutlineClipboardList },
    { name: 'Manage Schedules', path: '/admin/schedules', icon: HiOutlineCalendar },
    { name: 'Manage Students', path: '/admin/students', icon: HiOutlineUserCircle },
  ];

  const links = isAdmin ? adminLinks : studentLinks;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 flex items-center justify-center text-white shadow-md">
              <FaGraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white leading-none block">
                Orbit<span className="text-primary-400">X</span>
              </span>
              <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-400">
                {isAdmin ? 'Admin Portal' : 'Student LMS'}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
          >
            <HiX className="h-5 w-5" />
          </button>
        </div>

        {/* User preview */}
        <div className="px-6 py-4 border-b border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-primary-600/30 border border-primary-500/40 text-primary-300 flex items-center justify-center font-bold text-sm">
              {user?.username ? user.username.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">
                {user?.username || 'User'}
              </p>
              <span className="inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-primary-500/20 text-primary-300">
                {user?.user_type || 'student'}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.end}
                onClick={() => onClose && onClose()}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80'
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="truncate">{link.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer logout */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors"
          >
            <HiOutlineLogout className="h-5 w-5 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  studentBatchService,
  assignmentService,
  resourceService,
  learningLinkService,
  scheduleService,
  studentProfileService,
} from '../../api/apiServices';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineAcademicCap,
  HiOutlineClipboardList,
  HiOutlineDocumentText,
  HiOutlineLink,
  HiOutlineCalendar,
  HiOutlinePencilAlt,
  HiArrowRight,
  HiOutlineUserCircle,
} from 'react-icons/hi';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [batches, setBatches] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [resources, setResources] = useState([]);
  const [links, setLinks] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const studentId = user?.id || 1;

        // Fetch data concurrently with graceful fallbacks
        const [batchesRes, assignRes, resRes, linksRes, schedRes, profRes] = await Promise.allSettled([
          studentBatchService.getByStudent(studentId),
          assignmentService.getAll(),
          resourceService.getAll(),
          learningLinkService.getAll(),
          scheduleService.getAll(),
          studentProfileService.getProfile(studentId),
        ]);

        if (batchesRes.status === 'fulfilled') setBatches(batchesRes.value.data || []);
        if (assignRes.status === 'fulfilled') setAssignments(assignRes.value.data || []);
        if (resRes.status === 'fulfilled') setResources(resRes.value.data || []);
        if (linksRes.status === 'fulfilled') setLinks(linksRes.value.data || []);
        if (schedRes.status === 'fulfilled') setSchedules(schedRes.value.data?.schedules || schedRes.value.data || []);
        if (profRes.status === 'fulfilled') setProfile(profRes.value.data?.profile || profRes.value.data || null);
      } catch (err) {
        console.error('Error loading student dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (loading) {
    return <LoadingSpinner text="Loading student dashboard..." size="lg" />;
  }

  const primaryBatch = batches.length > 0 ? batches[0] : null;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-primary-700 via-indigo-700 to-slate-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold uppercase tracking-wider mb-2">
              CDAC Student Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.username || 'Student'}! 👋
            </h1>
            <p className="mt-1 text-sm text-primary-100 max-w-xl">
              {primaryBatch
                ? `Enrolled in ${primaryBatch.course_name || 'Course'} (${primaryBatch.batch_name || 'Current Batch'})`
                : 'Ready to continue your CDAC learning journey? Explore courses, handouts, and assignments.'}
            </p>
          </div>
          <Link to="/student/profile">
            <Button variant="secondary" size="md" icon={HiOutlineUserCircle}>
              My Profile
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="p-5">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <HiOutlineAcademicCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">
                {batches.length}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-medium">
                Active Batches
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <HiOutlineClipboardList className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">
                {assignments.length}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-medium">
                Assignments
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <HiOutlineDocumentText className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">
                {resources.length}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-medium">
                Study Handouts
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
              <HiOutlineCalendar className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">
                {schedules.length}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-medium">
                Schedules
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Upcoming Assignments & Recent Materials */}
        <div className="lg:col-span-2 space-y-8">
          {/* Upcoming Assignments */}
          <Card
            title="Upcoming Assignments"
            subtitle="Assignments requiring completion and laboratory submission"
            action={
              <Link to="/student/assignments">
                <Button variant="ghost" size="sm" icon={HiArrowRight}>
                  View All
                </Button>
              </Link>
            }
          >
            {assignments.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
                No active assignments published yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {assignments.slice(0, 4).map((assign) => (
                  <div key={assign.assignment_id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {assign.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Module: {assign.module_name || `Module #${assign.module_id}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {assign.due_date && (
                        <Badge variant="yellow">
                          Due: {new Date(assign.due_date).toLocaleDateString()}
                        </Badge>
                      )}
                      <Link to="/student/submissions">
                        <Button variant="outline" size="sm">
                          Submit
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recent Resources */}
          <Card
            title="Recent Study Materials"
            subtitle="Handouts, lab notes, and presentations uploaded by faculty"
            action={
              <Link to="/student/materials">
                <Button variant="ghost" size="sm" icon={HiArrowRight}>
                  All Handouts
                </Button>
              </Link>
            }
          >
            {resources.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
                No study resources uploaded yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {resources.slice(0, 4).map((res) => (
                  <div
                    key={res.resource_id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <Badge variant="blue">{res.resource_type || 'PDF'}</Badge>
                        <span className="text-[10px] text-slate-400">
                          {res.module_name || 'Module'}
                        </span>
                      </div>
                      <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                        {res.title}
                      </h5>
                    </div>
                    {res.resource_url && (
                      <a
                        href={res.resource_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 inline-flex items-center gap-1"
                      >
                        Open Resource &rarr;
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Quick Links & Schedule Overview */}
        <div className="space-y-8">
          {/* Quick Learning Links */}
          <Card
            title="Learning References"
            subtitle="Curated documentation & tutorials"
            action={
              <Link to="/student/learning-links">
                <Button variant="ghost" size="sm">
                  More
                </Button>
              </Link>
            }
          >
            {links.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
                No learning links available.
              </p>
            ) : (
              <div className="space-y-2.5">
                {links.slice(0, 5).map((lnk) => (
                  <a
                    key={lnk.link_id}
                    href={lnk.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-700/60 bg-white dark:bg-slate-800 hover:border-primary-400 dark:hover:border-primary-500 transition-colors flex items-center justify-between text-xs group"
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <HiOutlineLink className="h-4 w-4 text-primary-500 shrink-0" />
                      <span className="font-medium text-slate-700 dark:text-slate-200 truncate group-hover:text-primary-600 dark:group-hover:text-primary-400">
                        {lnk.title}
                      </span>
                    </div>
                    <span className="text-slate-400 group-hover:text-primary-500 shrink-0">&rarr;</span>
                  </a>
                ))}
              </div>
            )}
          </Card>

          {/* Quick Nav Shortcuts */}
          <Card title="Quick Shortcuts">
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/student/notes"
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700 text-center hover:bg-primary-50 dark:hover:bg-primary-950/40 transition-colors group"
              >
                <HiOutlinePencilAlt className="h-6 w-6 mx-auto text-primary-600 dark:text-primary-400 mb-1" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block group-hover:text-primary-600">
                  My Notes
                </span>
              </Link>
              <Link
                to="/student/schedule"
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700 text-center hover:bg-primary-50 dark:hover:bg-primary-950/40 transition-colors group"
              >
                <HiOutlineCalendar className="h-6 w-6 mx-auto text-indigo-600 dark:text-indigo-400 mb-1" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block group-hover:text-primary-600">
                  Timetable
                </span>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;

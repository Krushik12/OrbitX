import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  courseService,
  batchService,
  moduleService,
  assignmentService,
  resourceService,
  studentBatchService,
} from '../../api/apiServices';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineBookOpen,
  HiOutlineUsers,
  HiOutlineCollection,
  HiOutlineClipboardList,
  HiOutlineFolder,
  HiOutlineCalendar,
  HiArrowRight,
  HiOutlinePlus,
} from 'react-icons/hi';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    courses: [],
    batches: [],
    modules: [],
    assignments: [],
    resources: [],
    enrollments: [],
  });

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        const [cRes, bRes, mRes, aRes, rRes, eRes] = await Promise.allSettled([
          courseService.getAll(),
          batchService.getAll(),
          moduleService.getAll(),
          assignmentService.getAll(),
          resourceService.getAll(),
          studentBatchService.getAll(),
        ]);

        setStats({
          courses: cRes.status === 'fulfilled' ? cRes.value.data || [] : [],
          batches: bRes.status === 'fulfilled' ? bRes.value.data || [] : [],
          modules: mRes.status === 'fulfilled' ? mRes.value.data || [] : [],
          assignments: aRes.status === 'fulfilled' ? aRes.value.data || [] : [],
          resources: rRes.status === 'fulfilled' ? rRes.value.data || [] : [],
          enrollments: eRes.status === 'fulfilled' ? eRes.value.data || [] : [],
        });
      } catch (err) {
        console.error('Error fetching admin overview:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  if (loading) return <LoadingSpinner text="Loading administration analytics..." size="lg" />;

  const metricCards = [
    { title: 'Courses', count: stats.courses.length, icon: HiOutlineBookOpen, color: 'blue', link: '/admin/courses' },
    { title: 'Batches', count: stats.batches.length, icon: HiOutlineUsers, color: 'indigo', link: '/admin/batches' },
    { title: 'Modules', count: stats.modules.length, icon: HiOutlineCollection, color: 'purple', link: '/admin/modules' },
    { title: 'Assignments', count: stats.assignments.length, icon: HiOutlineClipboardList, color: 'amber', link: '/admin/assignments' },
    { title: 'Resources', count: stats.resources.length, icon: HiOutlineFolder, color: 'emerald', link: '/admin/resources' },
    { title: 'Student Enrollments', count: stats.enrollments.length, icon: HiOutlineUsers, color: 'rose', link: '/admin/students' },
  ];

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-primary-900 p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <Badge variant="purple" className="mb-2">Admin Control Center</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              OrbitX Administration Console
            </h1>
            <p className="mt-1 text-sm text-slate-300 max-w-xl">
              Welcome, {user?.username}. Manage courses, curriculum modules, faculty resources, lab assignments, and students across CDAC tracks.
            </p>
          </div>
          <div className="flex gap-2">
            <Link to="/admin/courses">
              <Button variant="primary" size="md" icon={HiOutlinePlus}>
                Add Course
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {metricCards.map((m, idx) => {
          const Icon = m.icon;
          return (
            <Link key={idx} to={m.link}>
              <Card className="p-4 text-center hover:border-primary-500 transition-all hover:-translate-y-0.5">
                <div className="h-10 w-10 mx-auto rounded-xl bg-slate-100 dark:bg-slate-700/60 text-primary-600 dark:text-primary-400 flex items-center justify-center mb-2">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">
                  {m.count}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-0.5">
                  {m.title}
                </p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Recent Batches & Courses Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Batches */}
        <Card
          title="Active Batches"
          subtitle="Recent CDAC batches configured on the platform"
          action={
            <Link to="/admin/batches">
              <Button variant="ghost" size="sm" icon={HiArrowRight}>
                Manage
              </Button>
            </Link>
          }
        >
          {stats.batches.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
              No batches created yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
              {stats.batches.slice(0, 5).map((b) => (
                <div key={b.batch_id} className="py-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {b.batch_name}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Course: {b.course_name || `Course #${b.course_id}`}
                    </p>
                  </div>
                  <Badge variant="blue">
                    {b.start_date ? new Date(b.start_date).toLocaleDateString() : 'Active'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Courses List */}
        <Card
          title="Configured Programs"
          subtitle="Curriculum diplomas and certificate streams"
          action={
            <Link to="/admin/courses">
              <Button variant="ghost" size="sm" icon={HiArrowRight}>
                Manage
              </Button>
            </Link>
          }
        >
          {stats.courses.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
              No courses configured yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
              {stats.courses.slice(0, 5).map((c) => (
                <div key={c.course_id} className="py-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {c.course_name}
                    </h4>
                    <span className="font-mono text-xs text-primary-600 dark:text-primary-400">
                      Code: {c.course_code}
                    </span>
                  </div>
                  <Badge variant="indigo">ID #{c.course_id}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;

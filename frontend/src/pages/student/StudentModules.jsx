import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { moduleService, courseService } from '../../api/apiServices';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiOutlineCollection, HiOutlineFolder, HiOutlineClipboardList, HiOutlineSearch } from 'react-icons/hi';

const StudentModules = () => {
  const [loading, setLoading] = useState(true);
  const [modules, setModules] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [modRes, crsRes] = await Promise.allSettled([
          moduleService.getAll(),
          courseService.getAll(),
        ]);
        if (modRes.status === 'fulfilled') setModules(modRes.value.data || []);
        if (crsRes.status === 'fulfilled') setCourses(crsRes.value.data || []);
      } catch (err) {
        console.error('Error fetching modules:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredModules = modules.filter((mod) => {
    const matchesCourse = selectedCourse === 'ALL' || String(mod.course_id) === String(selectedCourse);
    const matchesSearch =
      mod.module_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mod.course_name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCourse && matchesSearch;
  });

  if (loading) return <LoadingSpinner text="Loading curriculum modules..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Curriculum Modules
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Explore CDAC learning modules, sequential order, and subject tracks
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <HiOutlineSearch className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search module name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Course:</span>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="ALL">All Courses</option>
              {courses.map((crs) => (
                <option key={crs.course_id} value={crs.course_id}>
                  {crs.course_name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Modules Grid */}
      {filteredModules.length === 0 ? (
        <Card className="text-center py-12">
          <HiOutlineCollection className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-600 dark:text-slate-400 font-medium">No modules found.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredModules.map((mod) => (
            <Card key={mod.module_id} className="flex flex-col justify-between hover:border-primary-400">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="indigo">Sequence #{mod.module_order || '1'}</Badge>
                  <span className="text-xs text-slate-400">{mod.course_name || 'Course'}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {mod.module_name}
                </h3>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between">
                <Link to="/student/materials">
                  <Button variant="ghost" size="sm" icon={HiOutlineFolder}>
                    Study Materials
                  </Button>
                </Link>
                <Link to="/student/assignments">
                  <Button variant="outline" size="sm" icon={HiOutlineClipboardList}>
                    Assignments
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentModules;

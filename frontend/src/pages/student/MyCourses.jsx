import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { studentBatchService, courseService } from '../../api/apiServices';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiOutlineAcademicCap, HiOutlineCalendar, HiArrowRight } from 'react-icons/hi';

const MyCourses = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [enrolledBatches, setEnrolledBatches] = useState([]);
  const [allCourses, setAllCourses] = useState([]);

  useEffect(() => {
    const loadCourses = async () => {
      setLoading(true);
      try {
        const studentId = user?.id || 1;
        const [batchesRes, coursesRes] = await Promise.allSettled([
          studentBatchService.getByStudent(studentId),
          courseService.getAll(),
        ]);

        if (batchesRes.status === 'fulfilled') setEnrolledBatches(batchesRes.value.data || []);
        if (coursesRes.status === 'fulfilled') setAllCourses(coursesRes.value.data || []);
      } catch (err) {
        console.error('Error loading courses:', err);
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, [user]);

  if (loading) {
    return <LoadingSpinner text="Loading enrolled courses..." />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          My Courses & Batches
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review your enrolled CDAC batches, curriculum tracks, and active schedules
        </p>
      </div>

      {/* Enrolled Batches */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">
          Active Enrolled Batches
        </h2>
        {enrolledBatches.length === 0 ? (
          <Card className="text-center py-8">
            <HiOutlineAcademicCap className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-600 dark:text-slate-400 font-medium">
              You are not currently enrolled in any specific batch.
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Contact your CDAC center administrator to assign you to a batch.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrolledBatches.map((batch) => (
              <Card key={batch.batch_id || batch.id} className="flex flex-col justify-between hover:border-primary-400">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="green">Active Enrollment</Badge>
                    <span className="text-xs font-mono font-semibold text-primary-600 dark:text-primary-400">
                      {batch.course_code || 'CDAC-WPT'}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {batch.course_name || 'Post Graduate Diploma'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 font-medium mt-1">
                    Batch: {batch.batch_name}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/80 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <HiOutlineCalendar className="h-4 w-4 text-slate-400" />
                      <span>
                        Start Date:{' '}
                        {batch.start_date ? new Date(batch.start_date).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <HiOutlineCalendar className="h-4 w-4 text-slate-400" />
                      <span>
                        End Date:{' '}
                        {batch.end_date ? new Date(batch.end_date).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <Link to={`/student/modules`}>
                    <Button variant="outline" size="sm" icon={HiArrowRight}>
                      View Modules
                    </Button>
                  </Link>
                  <Link to={`/student/schedule`}>
                    <Button variant="ghost" size="sm">
                      Batch Schedule
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Available CDAC Courses Directory */}
      <div className="pt-6">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">
          All Available CDAC Programs
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {allCourses.map((course) => (
            <Card key={course.course_id} className="bg-slate-50/50 dark:bg-slate-800/60">
              <div className="flex items-start justify-between">
                <div>
                  <Badge variant="blue">{course.course_code}</Badge>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mt-2">
                    {course.course_name}
                  </h4>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Curriculum approved by C-DAC ACTS Pune. Includes comprehensive modules and lab assessments.
              </p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MyCourses;

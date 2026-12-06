import React, { useState, useEffect } from 'react';
import { scheduleService } from '../../api/apiServices';
import { UPLOADS_BASE_URL } from '../../api/axiosClient';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiOutlineCalendar, HiOutlineEye, HiOutlineDownload } from 'react-icons/hi';

const CourseSchedule = () => {
  const [loading, setLoading] = useState(true);
  const [schedules, setSchedules] = useState([]);
  const [activeTab, setActiveTab] = useState('ALL');
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    const fetchSchedules = async () => {
      setLoading(true);
      try {
        const res = await scheduleService.getAll();
        setSchedules(res.data?.schedules || res.data || []);
      } catch (err) {
        console.error('Error fetching schedules:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSchedules();
  }, []);

  const filtered = schedules.filter((s) => {
    if (activeTab === 'SIX_MONTH') return s.schedule_type === 'SIX_MONTH';
    if (activeTab === 'MODULE') return s.schedule_type === 'MODULE';
    return true;
  });

  if (loading) return <LoadingSpinner text="Loading schedules..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Course & Module Schedules
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Official CDAC 6-month roadmap documents and module-specific timetables
          </p>
        </div>

        {/* Tab Selector */}
        <div className="inline-flex rounded-lg bg-slate-200/80 dark:bg-slate-800 p-1">
          <button
            onClick={() => setActiveTab('ALL')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'ALL'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            All Schedules
          </button>
          <button
            onClick={() => setActiveTab('SIX_MONTH')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'SIX_MONTH'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            6-Month Roadmap
          </button>
          <button
            onClick={() => setActiveTab('MODULE')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'MODULE'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Module Timetables
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="text-center py-12">
          <HiOutlineCalendar className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-600 dark:text-slate-400 font-medium">No schedule documents found.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const imageUrl = `${UPLOADS_BASE_URL}/${item.image_path}`;

            return (
              <Card key={item.schedule_id} className="overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="relative aspect-video bg-slate-100 dark:bg-slate-900 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 mb-4 group">
                    <img
                      src={imageUrl}
                      alt={item.schedule_title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=600&auto=format&fit=crop&q=60';
                      }}
                    />
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button
                        variant="primary"
                        size="sm"
                        icon={HiOutlineEye}
                        onClick={() => setPreviewImage({ url: imageUrl, title: item.schedule_title })}
                      >
                        Enlarge Preview
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={item.schedule_type === 'SIX_MONTH' ? 'purple' : 'blue'}>
                      {item.schedule_type === 'SIX_MONTH' ? '6-Month Plan' : 'Module Schedule'}
                    </Badge>
                    {item.module_id && (
                      <span className="text-xs text-slate-400">Module #{item.module_id}</span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {item.schedule_title}
                  </h3>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    {item.uploaded_at ? new Date(item.uploaded_at).toLocaleDateString() : 'Updated'}
                  </span>
                  <a href={imageUrl} target="_blank" rel="noreferrer">
                    <Button variant="outline" size="sm" icon={HiOutlineDownload}>
                      Download
                    </Button>
                  </a>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      <Modal
        isOpen={!!previewImage}
        onClose={() => setPreviewImage(null)}
        title={previewImage?.title || 'Schedule Document'}
        maxWidth="max-w-4xl"
      >
        <div className="flex flex-col items-center">
          <img
            src={previewImage?.url}
            alt={previewImage?.title}
            className="w-full h-auto max-h-[75vh] object-contain rounded-lg border border-slate-200 dark:border-slate-700"
          />
          <div className="mt-4 flex justify-end w-full">
            <a href={previewImage?.url} target="_blank" rel="noreferrer">
              <Button variant="primary" size="md" icon={HiOutlineDownload}>
                Download High-Resolution Image
              </Button>
            </a>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CourseSchedule;

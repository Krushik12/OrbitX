import React, { useState, useEffect } from 'react';
import { scheduleService, moduleService } from '../../api/apiServices';
import { UPLOADS_BASE_URL } from '../../api/axiosClient';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineCalendar,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineUpload,
  HiOutlineInformationCircle,
  HiOutlineCheckCircle,
} from 'react-icons/hi';

const ManageSchedules = () => {
  const [schedules, setSchedules] = useState([]);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  // Upload Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [scheduleType, setScheduleType] = useState('SIX_MONTH');
  const [moduleId, setModuleId] = useState('');
  const [title, setTitle] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [schedRes, modRes] = await Promise.allSettled([
        scheduleService.getAll(),
        moduleService.getAll(),
      ]);
      if (schedRes.status === 'fulfilled') setSchedules(schedRes.value.data?.schedules || schedRes.value.data || []);
      if (modRes.status === 'fulfilled') setModules(modRes.value.data || []);
    } catch (err) {
      console.error('Error fetching schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenUpload = () => {
    setScheduleType('SIX_MONTH');
    setModuleId('');
    setTitle('');
    setImageFile(null);
    setMessage({ type: '', text: '' });
    setModalOpen(true);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setMessage({ type: 'error', text: 'Schedule title is required.' });
      return;
    }
    if (!imageFile) {
      setMessage({ type: 'error', text: 'Please select a timetable image file.' });
      return;
    }
    if (scheduleType === 'MODULE' && !moduleId) {
      setMessage({ type: 'error', text: 'Please select a module for module schedules.' });
      return;
    }

    setUploading(true);
    setMessage({ type: '', text: '' });

    try {
      const formData = new FormData();
      formData.append('schedule_type', scheduleType);
      formData.append('schedule_title', title.trim());
      formData.append('schedule_image', imageFile);
      if (scheduleType === 'MODULE' && moduleId) {
        formData.append('module_id', moduleId);
      }

      await scheduleService.upload(formData);
      setMessage({ type: 'success', text: 'Schedule document uploaded successfully!' });
      await loadData();
      setTimeout(() => {
        setModalOpen(false);
      }, 1500);
    } catch (err) {
      console.error('Upload schedule error:', err);
      const msg = err.response?.data?.message || 'Failed to upload schedule image.';
      setMessage({ type: 'error', text: msg });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this schedule document?')) return;
    try {
      await scheduleService.delete(id);
      setSchedules((prev) => prev.filter((s) => s.schedule_id !== id));
    } catch (err) {
      console.error('Delete schedule error:', err);
      alert('Failed to delete schedule.');
    }
  };

  if (loading) return <LoadingSpinner text="Loading schedules..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Manage Schedule Documents
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Publish roadmap documents, cohort calendars, and module timetable images
          </p>
        </div>
        <Button variant="primary" size="md" icon={HiOutlinePlus} onClick={handleOpenUpload}>
          Upload Schedule Image
        </Button>
      </div>

      <Card>
        {schedules.length === 0 ? (
          <div className="text-center py-12">
            <HiOutlineCalendar className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-600 dark:text-slate-400 font-medium">No schedule documents published yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">Preview</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Module</th>
                  <th className="px-4 py-3">Uploaded</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {schedules.map((s) => {
                  const imgUrl = `${UPLOADS_BASE_URL}/${s.image_path}`;
                  return (
                    <tr key={s.schedule_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <img
                          src={imgUrl}
                          alt={s.schedule_title}
                          className="h-12 w-16 object-cover rounded border border-slate-200 dark:border-slate-700"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=100';
                          }}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={s.schedule_type === 'SIX_MONTH' ? 'purple' : 'blue'}>
                          {s.schedule_type === 'SIX_MONTH' ? '6-Month Plan' : 'Module Timetable'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        {s.schedule_title}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {s.module_id ? `Module #${s.module_id}` : 'All Modules'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {s.uploaded_at ? new Date(s.uploaded_at).toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="danger"
                          size="sm"
                          icon={HiOutlineTrash}
                          onClick={() => handleDelete(s.schedule_id)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Upload Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Upload Schedule Image Document"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          {message.text && (
            <div
              className={`p-3 rounded-lg text-sm flex items-start gap-2 ${
                message.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
              }`}
            >
              {message.type === 'success' ? (
                <HiOutlineCheckCircle className="h-5 w-5 shrink-0 text-emerald-500 mt-0.5" />
              ) : (
                <HiOutlineInformationCircle className="h-5 w-5 shrink-0 text-rose-500 mt-0.5" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Schedule Category
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`flex items-center justify-center p-3 rounded-lg border text-sm font-medium cursor-pointer transition-all ${
                  scheduleType === 'SIX_MONTH'
                    ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                <input
                  type="radio"
                  name="scheduleType"
                  value="SIX_MONTH"
                  checked={scheduleType === 'SIX_MONTH'}
                  onChange={() => setScheduleType('SIX_MONTH')}
                  className="sr-only"
                />
                <span>6-Month Roadmap</span>
              </label>
              <label
                className={`flex items-center justify-center p-3 rounded-lg border text-sm font-medium cursor-pointer transition-all ${
                  scheduleType === 'MODULE'
                    ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                <input
                  type="radio"
                  name="scheduleType"
                  value="MODULE"
                  checked={scheduleType === 'MODULE'}
                  onChange={() => setScheduleType('MODULE')}
                  className="sr-only"
                />
                <span>Module Timetable</span>
              </label>
            </div>
          </div>

          {scheduleType === 'MODULE' && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Target Module
              </label>
              <select
                required
                value={moduleId}
                onChange={(e) => setModuleId(e.target.value)}
                className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">-- Select Module --</option>
                {modules.map((m) => (
                  <option key={m.module_id} value={m.module_id}>
                    {m.module_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Schedule Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. CDAC PG-DAC 2026 Batch Roadmap"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Select Timetable Image (PNG, JPG, WebP)
            </label>
            <input
              type="file"
              accept="image/*"
              required
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-slate-700 dark:file:text-slate-200"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
            <Button variant="outline" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={uploading}
              icon={HiOutlineUpload}
            >
              Upload Schedule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageSchedules;

import React, { useState, useEffect } from 'react';
import { batchService, courseService } from '../../api/apiServices';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineUsers,
  HiOutlinePlus,
  HiOutlinePencilAlt,
  HiOutlineTrash,
  HiOutlineSearch,
  HiOutlineInformationCircle,
} from 'react-icons/hi';

const ManageBatches = () => {
  const [batches, setBatches] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [formData, setFormData] = useState({
    course_id: '',
    batch_name: '',
    start_date: '',
    end_date: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [batchesRes, coursesRes] = await Promise.allSettled([
        batchService.getAll(),
        courseService.getAll(),
      ]);
      if (batchesRes.status === 'fulfilled') setBatches(batchesRes.value.data || []);
      if (coursesRes.status === 'fulfilled') setCourses(coursesRes.value.data || []);
    } catch (err) {
      console.error('Error fetching batches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingBatch(null);
    setFormData({
      course_id: courses[0]?.course_id || '',
      batch_name: '',
      start_date: '',
      end_date: '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (batch) => {
    setEditingBatch(batch);
    setFormData({
      course_id: batch.course_id || '',
      batch_name: batch.batch_name || '',
      start_date: batch.start_date ? batch.start_date.substring(0, 10) : '',
      end_date: batch.end_date ? batch.end_date.substring(0, 10) : '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.course_id || !formData.batch_name.trim()) {
      setError('Please select a course and enter batch name.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (editingBatch) {
        await batchService.update(editingBatch.batch_id, {
          course_id: Number(formData.course_id),
          batch_name: formData.batch_name.trim(),
          start_date: formData.start_date || null,
          end_date: formData.end_date || null,
        });
      } else {
        await batchService.create({
          course_id: Number(formData.course_id),
          batch_name: formData.batch_name.trim(),
          start_date: formData.start_date || null,
          end_date: formData.end_date || null,
        });
      }
      await loadData();
      setModalOpen(false);
    } catch (err) {
      console.error('Save batch error:', err);
      const msg = err.response?.data?.message || 'Failed to save batch.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this batch?')) return;
    try {
      await batchService.delete(id);
      setBatches((prev) => prev.filter((b) => b.batch_id !== id));
    } catch (err) {
      console.error('Delete batch error:', err);
      alert(err.response?.data?.message || 'Cannot delete batch because it has associated students or schedules.');
    }
  };

  const filtered = batches.filter((b) => {
    return (
      b.batch_name?.toLowerCase().includes(search.toLowerCase()) ||
      b.course_name?.toLowerCase().includes(search.toLowerCase())
    );
  });

  if (loading) return <LoadingSpinner text="Loading batches..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Manage Batches
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure student cohorts, cohort dates, and course linkages
          </p>
        </div>
        <Button variant="primary" size="md" icon={HiOutlinePlus} onClick={handleOpenAdd}>
          Add New Batch
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative w-full sm:w-80">
          <HiOutlineSearch className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search by batch or course name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <HiOutlineUsers className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-600 dark:text-slate-400 font-medium">No batches found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Batch Name</th>
                  <th className="px-4 py-3">Associated Course</th>
                  <th className="px-4 py-3">Start Date</th>
                  <th className="px-4 py-3">End Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {filtered.map((b) => (
                  <tr key={b.batch_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">#{b.batch_id}</td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {b.batch_name}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="indigo">{b.course_name || `Course #${b.course_id}`}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {b.start_date ? new Date(b.start_date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {b.end_date ? new Date(b.end_date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        icon={HiOutlinePencilAlt}
                        onClick={() => handleOpenEdit(b)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        icon={HiOutlineTrash}
                        onClick={() => handleDelete(b.batch_id)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBatch ? 'Edit Batch' : 'Add New Batch'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 text-sm flex items-center gap-2">
              <HiOutlineInformationCircle className="h-5 w-5 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Course
            </label>
            <select
              required
              value={formData.course_id}
              onChange={(e) => setFormData({ ...formData, course_id: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- Select Course --</option>
              {courses.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.course_name} ({c.course_code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Batch Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. March 2026 Batch A"
              value={formData.batch_name}
              onChange={(e) => setFormData({ ...formData, batch_name: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                End Date
              </label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
            <Button variant="outline" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" loading={saving}>
              {editingBatch ? 'Save Changes' : 'Create Batch'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageBatches;

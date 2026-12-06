import React, { useState, useEffect } from 'react';
import { moduleService, courseService } from '../../api/apiServices';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineCollection,
  HiOutlinePlus,
  HiOutlinePencilAlt,
  HiOutlineTrash,
  HiOutlineSearch,
  HiOutlineInformationCircle,
} from 'react-icons/hi';

const ManageModules = () => {
  const [modules, setModules] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [formData, setFormData] = useState({
    course_id: '',
    module_name: '',
    module_order: '1',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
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

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingModule(null);
    setFormData({
      course_id: courses[0]?.course_id || '',
      module_name: '',
      module_order: '1',
    });
    setError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (mod) => {
    setEditingModule(mod);
    setFormData({
      course_id: mod.course_id || '',
      module_name: mod.module_name || '',
      module_order: String(mod.module_order || '1'),
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.course_id || !formData.module_name.trim()) {
      setError('Please select a course and enter module name.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (editingModule) {
        await moduleService.update(editingModule.module_id, {
          course_id: Number(formData.course_id),
          module_name: formData.module_name.trim(),
          module_order: Number(formData.module_order) || 1,
        });
      } else {
        await moduleService.create({
          course_id: Number(formData.course_id),
          module_name: formData.module_name.trim(),
          module_order: Number(formData.module_order) || 1,
        });
      }
      await loadData();
      setModalOpen(false);
    } catch (err) {
      console.error('Save module error:', err);
      const msg = err.response?.data?.message || 'Failed to save module.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this module?')) return;
    try {
      await moduleService.delete(id);
      setModules((prev) => prev.filter((m) => m.module_id !== id));
    } catch (err) {
      console.error('Delete module error:', err);
      alert(err.response?.data?.message || 'Cannot delete module because related assignments or resources exist.');
    }
  };

  const filtered = modules.filter((m) => {
    return (
      m.module_name?.toLowerCase().includes(search.toLowerCase()) ||
      m.course_name?.toLowerCase().includes(search.toLowerCase())
    );
  });

  if (loading) return <LoadingSpinner text="Loading modules..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Manage Modules
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure syllabus modules, course association, and sequential syllabus order
          </p>
        </div>
        <Button variant="primary" size="md" icon={HiOutlinePlus} onClick={handleOpenAdd}>
          Add New Module
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative w-full sm:w-80">
          <HiOutlineSearch className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search module or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <HiOutlineCollection className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-600 dark:text-slate-400 font-medium">No modules found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Module Name</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {filtered.map((m) => (
                  <tr key={m.module_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">#{m.module_id}</td>
                    <td className="px-4 py-3.5">
                      <Badge variant="indigo">Seq #{m.module_order || '1'}</Badge>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {m.module_name}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {m.course_name || `Course #${m.course_id}`}
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        icon={HiOutlinePencilAlt}
                        onClick={() => handleOpenEdit(m)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        icon={HiOutlineTrash}
                        onClick={() => handleDelete(m.module_id)}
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
        title={editingModule ? 'Edit Module' : 'Add New Module'}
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
                  {c.course_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Module Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Advanced Web Technologies (React & Node)"
              value={formData.module_name}
              onChange={(e) => setFormData({ ...formData, module_name: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Module Sequence Order (Integer)
            </label>
            <input
              type="number"
              min="1"
              required
              value={formData.module_order}
              onChange={(e) => setFormData({ ...formData, module_order: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
            <Button variant="outline" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" loading={saving}>
              {editingModule ? 'Save Changes' : 'Create Module'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageModules;

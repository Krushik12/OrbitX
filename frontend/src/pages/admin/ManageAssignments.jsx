import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { assignmentService, moduleService } from '../../api/apiServices';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineClipboardList,
  HiOutlinePlus,
  HiOutlinePencilAlt,
  HiOutlineTrash,
  HiOutlineSearch,
  HiOutlineInformationCircle,
} from 'react-icons/hi';

const ManageAssignments = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [formData, setFormData] = useState({
    module_id: '',
    title: '',
    assignment_file: '',
    due_date: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [assignRes, modRes] = await Promise.allSettled([
        assignmentService.getAll(),
        moduleService.getAll(),
      ]);
      if (assignRes.status === 'fulfilled') setAssignments(assignRes.value.data || []);
      if (modRes.status === 'fulfilled') setModules(modRes.value.data || []);
    } catch (err) {
      console.error('Error fetching assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingAssignment(null);
    setFormData({
      module_id: modules[0]?.module_id || '',
      title: '',
      assignment_file: '',
      due_date: '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (assign) => {
    setEditingAssignment(assign);
    setFormData({
      module_id: assign.module_id || '',
      title: assign.title || '',
      assignment_file: assign.assignment_file || '',
      due_date: assign.due_date ? assign.due_date.substring(0, 10) : '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.module_id || !formData.title.trim()) {
      setError('Module and assignment title are required.');
      return;
    }

    setSaving(true);
    setError('');
    const createdBy = user?.id || 1;

    try {
      if (editingAssignment) {
        await assignmentService.update(editingAssignment.assignment_id, {
          module_id: Number(formData.module_id),
          title: formData.title.trim(),
          assignment_file: formData.assignment_file || null,
          due_date: formData.due_date || null,
        });
      } else {
        await assignmentService.create({
          module_id: Number(formData.module_id),
          title: formData.title.trim(),
          assignment_file: formData.assignment_file || null,
          due_date: formData.due_date || null,
          created_by: createdBy,
        });
      }
      await loadData();
      setModalOpen(false);
    } catch (err) {
      console.error('Save assignment error:', err);
      const msg = err.response?.data?.message || 'Failed to save assignment.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this assignment?')) return;
    try {
      await assignmentService.delete(id);
      setAssignments((prev) => prev.filter((a) => a.assignment_id !== id));
    } catch (err) {
      console.error('Delete assignment error:', err);
      alert('Failed to delete assignment.');
    }
  };

  const filtered = assignments.filter((a) => {
    return (
      a.title?.toLowerCase().includes(search.toLowerCase()) ||
      a.module_name?.toLowerCase().includes(search.toLowerCase())
    );
  });

  if (loading) return <LoadingSpinner text="Loading assignments..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Manage Assignments
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Create lab tasks, set submission deadlines, and associate with modules
          </p>
        </div>
        <Button variant="primary" size="md" icon={HiOutlinePlus} onClick={handleOpenAdd}>
          Create Assignment
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative w-full sm:w-80">
          <HiOutlineSearch className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search assignment title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <HiOutlineClipboardList className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-600 dark:text-slate-400 font-medium">No assignments found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Module</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Published By</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {filtered.map((a) => (
                  <tr key={a.assignment_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">#{a.assignment_id}</td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {a.title}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {a.module_name || `Module #${a.module_id}`}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="yellow">
                        {a.due_date ? new Date(a.due_date).toLocaleDateString() : 'None'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {a.created_by_name || 'Admin'}
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        icon={HiOutlinePencilAlt}
                        onClick={() => handleOpenEdit(a)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        icon={HiOutlineTrash}
                        onClick={() => handleDelete(a.assignment_id)}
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
        title={editingAssignment ? 'Edit Assignment' : 'Create Assignment'}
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
              Module
            </label>
            <select
              required
              value={formData.module_id}
              onChange={(e) => setFormData({ ...formData, module_id: e.target.value })}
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

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Assignment Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Lab Exercise 3: React Router & State Management"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Due Date
            </label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Assignment Handout File / Reference (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. lab_instructions_v1.pdf"
              value={formData.assignment_file}
              onChange={(e) => setFormData({ ...formData, assignment_file: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
            <Button variant="outline" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" loading={saving}>
              {editingAssignment ? 'Save Changes' : 'Create Assignment'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageAssignments;

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { resourceService, moduleService } from '../../api/apiServices';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineFolder,
  HiOutlinePlus,
  HiOutlinePencilAlt,
  HiOutlineTrash,
  HiOutlineSearch,
  HiOutlineExternalLink,
  HiOutlineInformationCircle,
} from 'react-icons/hi';

const ManageResources = () => {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [formData, setFormData] = useState({
    module_id: '',
    title: '',
    description: '',
    resource_type: 'PDF',
    resource_url: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [resRes, modRes] = await Promise.allSettled([
        resourceService.getAll(),
        moduleService.getAll(),
      ]);
      if (resRes.status === 'fulfilled') setResources(resRes.value.data || []);
      if (modRes.status === 'fulfilled') setModules(modRes.value.data || []);
    } catch (err) {
      console.error('Error fetching resources:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingResource(null);
    setFormData({
      module_id: modules[0]?.module_id || '',
      title: '',
      description: '',
      resource_type: 'PDF',
      resource_url: '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (res) => {
    setEditingResource(res);
    setFormData({
      module_id: res.module_id || '',
      title: res.title || '',
      description: res.description || '',
      resource_type: res.resource_type || 'PDF',
      resource_url: res.resource_url || '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.module_id || !formData.title.trim() || !formData.resource_url.trim()) {
      setError('Module, title, and resource URL are required.');
      return;
    }

    setSaving(true);
    setError('');
    const uploaderId = user?.id || 1;

    try {
      if (editingResource) {
        await resourceService.update(editingResource.resource_id, {
          module_id: Number(formData.module_id),
          title: formData.title.trim(),
          description: formData.description || null,
          resource_type: formData.resource_type,
          resource_url: formData.resource_url.trim(),
        });
      } else {
        await resourceService.create({
          module_id: Number(formData.module_id),
          title: formData.title.trim(),
          description: formData.description || null,
          resource_type: formData.resource_type,
          resource_url: formData.resource_url.trim(),
          uploaded_by: uploaderId,
        });
      }
      await loadData();
      setModalOpen(false);
    } catch (err) {
      console.error('Save resource error:', err);
      const msg = err.response?.data?.message || 'Failed to save resource.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resource?')) return;
    try {
      await resourceService.delete(id);
      setResources((prev) => prev.filter((r) => r.resource_id !== id));
    } catch (err) {
      console.error('Delete resource error:', err);
      alert('Failed to delete resource.');
    }
  };

  const filtered = resources.filter((r) => {
    return (
      r.title?.toLowerCase().includes(search.toLowerCase()) ||
      r.module_name?.toLowerCase().includes(search.toLowerCase())
    );
  });

  if (loading) return <LoadingSpinner text="Loading study resources..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Manage Learning Resources
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Publish module PDFs, video recordings, presentation slides, and handouts
          </p>
        </div>
        <Button variant="primary" size="md" icon={HiOutlinePlus} onClick={handleOpenAdd}>
          Add New Resource
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative w-full sm:w-80">
          <HiOutlineSearch className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search resource title or module..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <HiOutlineFolder className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-600 dark:text-slate-400 font-medium">No resources found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Module</th>
                  <th className="px-4 py-3">URL / Link</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {filtered.map((r) => (
                  <tr key={r.resource_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">#{r.resource_id}</td>
                    <td className="px-4 py-3.5">
                      <Badge variant="blue">{r.resource_type || 'PDF'}</Badge>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {r.title}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {r.module_name || `Module #${r.module_id}`}
                    </td>
                    <td className="px-4 py-3.5">
                      <a
                        href={r.resource_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary-600 hover:text-primary-700 dark:text-primary-400 inline-flex items-center gap-1 font-mono text-xs truncate max-w-[150px]"
                      >
                        <span className="truncate">{r.resource_url}</span>
                        <HiOutlineExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        icon={HiOutlinePencilAlt}
                        onClick={() => handleOpenEdit(r)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        icon={HiOutlineTrash}
                        onClick={() => handleDelete(r.resource_id)}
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
        title={editingResource ? 'Edit Resource' : 'Add New Resource'}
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
              Resource Type
            </label>
            <select
              value={formData.resource_type}
              onChange={(e) => setFormData({ ...formData, resource_type: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="PDF">PDF Document</option>
              <option value="VIDEO">Video Link</option>
              <option value="NOTES">Notes / Slides</option>
              <option value="OTHER">Other Format</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Resource Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Node.js Streams & Buffers Lab Handout"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Resource URL / File Path
            </label>
            <input
              type="text"
              required
              placeholder="e.g. https://drive.google.com/... or sample.pdf"
              value={formData.resource_url}
              onChange={(e) => setFormData({ ...formData, resource_url: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Description (Optional)
            </label>
            <textarea
              rows="3"
              placeholder="Brief details about topics covered in this material..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            ></textarea>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
            <Button variant="outline" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" loading={saving}>
              {editingResource ? 'Save Changes' : 'Create Resource'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageResources;

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { noteService, moduleService } from '../../api/apiServices';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlinePencilAlt,
  HiOutlineTrash,
  HiOutlinePlus,
  HiOutlineSearch,
  HiOutlineInformationCircle,
} from 'react-icons/hi';

const MyNotes = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState([]);
  const [modules, setModules] = useState([]);
  const [search, setSearch] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState({ title: '', module_id: '', content: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadNotesAndModules = async () => {
    setLoading(true);
    try {
      const studentId = user?.id || 1;
      const [notesRes, modRes] = await Promise.allSettled([
        noteService.getByUser(studentId),
        moduleService.getAll(),
      ]);
      if (notesRes.status === 'fulfilled') setNotes(notesRes.value.data?.notes || notesRes.value.data || []);
      if (modRes.status === 'fulfilled') setModules(modRes.value.data || []);
    } catch (err) {
      console.error('Error fetching notes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotesAndModules();
  }, [user]);

  const handleOpenAdd = () => {
    setEditingNote(null);
    setFormData({ title: '', module_id: '', content: '' });
    setError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (note) => {
    setEditingNote(note);
    setFormData({
      title: note.title || '',
      module_id: note.module_id || '',
      content: note.content || '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Note title is required.');
      return;
    }

    setSaving(true);
    setError('');
    const studentId = user?.id || 1;

    try {
      if (editingNote) {
        await noteService.update(editingNote.note_id, {
          user_id: studentId,
          module_id: formData.module_id || null,
          title: formData.title.trim(),
          content: formData.content,
        });
      } else {
        await noteService.create({
          user_id: studentId,
          module_id: formData.module_id || null,
          title: formData.title.trim(),
          content: formData.content,
        });
      }

      await loadNotesAndModules();
      setModalOpen(false);
    } catch (err) {
      console.error('Save note error:', err);
      setError(err.response?.data?.message || 'Failed to save note.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    try {
      const studentId = user?.id || 1;
      await noteService.delete(noteId, studentId);
      setNotes((prev) => prev.filter((n) => n.note_id !== noteId));
    } catch (err) {
      console.error('Delete note error:', err);
      alert('Failed to delete note.');
    }
  };

  const filteredNotes = notes.filter((n) => {
    return (
      n.title?.toLowerCase().includes(search.toLowerCase()) ||
      n.content?.toLowerCase().includes(search.toLowerCase())
    );
  });

  if (loading) return <LoadingSpinner text="Loading your personal notes..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            My Revision Notes
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Personal lab learnings, quick revision cards, and technical snippets
          </p>
        </div>
        <Button variant="primary" size="md" icon={HiOutlinePlus} onClick={handleOpenAdd}>
          Create New Note
        </Button>
      </div>

      {/* Search Bar */}
      <Card className="p-4">
        <div className="relative w-full sm:w-80">
          <HiOutlineSearch className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search notes content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </Card>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <Card className="text-center py-12">
          <HiOutlinePencilAlt className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-600 dark:text-slate-400 font-medium">No notes created yet.</p>
          <p className="text-xs text-slate-400 mt-1">
            Click "Create New Note" to write down your lab keypoints.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNotes.map((note) => (
            <Card key={note.note_id} className="flex flex-col justify-between hover:border-primary-400">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="blue">
                    {note.module_id ? `Module #${note.module_id}` : 'General Note'}
                  </Badge>
                  <span className="text-[10px] text-slate-400">
                    {note.updated_at ? new Date(note.updated_at).toLocaleDateString() : 'Recent'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                  {note.title}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line line-clamp-5 leading-relaxed bg-slate-50 dark:bg-slate-900/60 p-3 rounded-lg border border-slate-100 dark:border-slate-700/60 font-mono">
                  {note.content || 'No content provided.'}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  icon={HiOutlinePencilAlt}
                  onClick={() => handleOpenEdit(note)}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  icon={HiOutlineTrash}
                  onClick={() => handleDelete(note.note_id)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingNote ? 'Edit Revision Note' : 'Create New Note'}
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
              Note Title
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Express Middleware Lifecycle Notes"
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Associate with Module (Optional)
            </label>
            <select
              value={formData.module_id}
              onChange={(e) => setFormData({ ...formData, module_id: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- General (No Specific Module) --</option>
              {modules.map((m) => (
                <option key={m.module_id} value={m.module_id}>
                  {m.module_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Content / Code Snippets
            </label>
            <textarea
              rows="6"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Write your notes, important commands, questions, or revision points..."
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-primary-500"
            ></textarea>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
            <Button variant="outline" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" loading={saving}>
              {editingNote ? 'Save Changes' : 'Create Note'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MyNotes;

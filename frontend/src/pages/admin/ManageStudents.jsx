import React, { useState, useEffect } from 'react';
import { studentBatchService, batchService, studentProfileService } from '../../api/apiServices';
import { UPLOADS_BASE_URL } from '../../api/axiosClient';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineUsers,
  HiOutlineUserAdd,
  HiOutlinePencilAlt,
  HiOutlineTrash,
  HiOutlineSearch,
  HiOutlineIdentification,
  HiOutlineInformationCircle,
} from 'react-icons/hi';
import { FaGithub, FaLinkedin } from 'react-icons/fa';

const ManageStudents = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Enroll / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEnrollment, setEditingEnrollment] = useState(null);
  const [formData, setFormData] = useState({ student_id: '', batch_id: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Profile View Modal
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [viewingProfile, setViewingProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [enrollRes, batchRes] = await Promise.allSettled([
        studentBatchService.getAll(),
        batchService.getAll(),
      ]);
      if (enrollRes.status === 'fulfilled') setEnrollments(enrollRes.value.data || []);
      if (batchRes.status === 'fulfilled') setBatches(batchRes.value.data || []);
    } catch (err) {
      console.error('Error fetching student enrollments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenEnroll = () => {
    setEditingEnrollment(null);
    setFormData({
      student_id: '',
      batch_id: batches[0]?.batch_id || '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (enr) => {
    setEditingEnrollment(enr);
    const id = enr.student_batch_id || enr.enrollment_id || enr.id;
    const stdId = enr.student_id || enr.user_id;
    setFormData({
      student_id: String(stdId || ''),
      batch_id: String(enr.batch_id || ''),
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.student_id || !formData.batch_id) {
      setError('Please provide student ID and select a batch.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (editingEnrollment) {
        const id = editingEnrollment.student_batch_id || editingEnrollment.enrollment_id || editingEnrollment.id;
        await studentBatchService.update(id, {
          student_id: Number(formData.student_id),
          batch_id: Number(formData.batch_id),
        });
      } else {
        await studentBatchService.enroll({
          student_id: Number(formData.student_id),
          batch_id: Number(formData.batch_id),
        });
      }
      await loadData();
      setModalOpen(false);
    } catch (err) {
      console.error('Enroll student error:', err);
      const msg = err.response?.data?.message || 'Failed to save student enrollment.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (enr) => {
    const id = enr.student_batch_id || enr.enrollment_id || enr.id;
    if (!window.confirm('Are you sure you want to remove this student enrollment?')) return;
    try {
      await studentBatchService.delete(id);
      setEnrollments((prev) =>
        prev.filter((item) => (item.student_batch_id || item.enrollment_id || item.id) !== id)
      );
    } catch (err) {
      console.error('Delete enrollment error:', err);
      alert('Failed to remove enrollment.');
    }
  };

  const handleViewProfile = async (studentId) => {
    setProfileLoading(true);
    setViewingProfile(null);
    setProfileModalOpen(true);
    try {
      const res = await studentProfileService.getProfile(studentId);
      setViewingProfile(res.data?.profile || res.data || null);
    } catch (err) {
      console.error('Error fetching student profile:', err);
      setViewingProfile(null);
    } finally {
      setProfileLoading(false);
    }
  };

  const filtered = enrollments.filter((e) => {
    const stdId = String(e.student_id || e.user_id || '');
    const bName = e.batch_name?.toLowerCase() || '';
    const cName = e.course_name?.toLowerCase() || '';
    return (
      stdId.includes(search) ||
      bName.includes(search.toLowerCase()) ||
      cName.includes(search.toLowerCase())
    );
  });

  if (loading) return <LoadingSpinner text="Loading student enrollments..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Manage Student Enrollments
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Assign students to CDAC batches, view cohort memberships, and inspect profiles
          </p>
        </div>
        <Button variant="primary" size="md" icon={HiOutlineUserAdd} onClick={handleOpenEnroll}>
          Enroll Student in Batch
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative w-full sm:w-80">
          <HiOutlineSearch className="absolute left-3 top-3 text-slate-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search by student ID or batch name..."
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
            <p className="text-slate-600 dark:text-slate-400 font-medium">No student enrollments found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">Enrollment ID</th>
                  <th className="px-4 py-3">Student / User ID</th>
                  <th className="px-4 py-3">Enrolled Batch</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {filtered.map((enr, idx) => {
                  const id = enr.student_batch_id || enr.enrollment_id || enr.id || idx + 1;
                  const studentId = enr.student_id || enr.user_id;

                  return (
                    <tr key={id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500">#{id}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            Student #{studentId}
                          </span>
                          <button
                            onClick={() => handleViewProfile(studentId)}
                            className="p-1 rounded text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/40 transition-colors"
                            title="View student profile details"
                          >
                            <HiOutlineIdentification className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-800 dark:text-slate-200">
                        {enr.batch_name || `Batch #${enr.batch_id}`}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="indigo">{enr.course_name || 'CDAC Track'}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          icon={HiOutlinePencilAlt}
                          onClick={() => handleOpenEdit(enr)}
                        >
                          Change Batch
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          icon={HiOutlineTrash}
                          onClick={() => handleDelete(enr)}
                        >
                          Remove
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

      {/* Enroll / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEnrollment ? 'Change Student Batch' : 'Enroll Student in Batch'}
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
              Student / User ID (Numeric)
            </label>
            <input
              type="number"
              min="1"
              required
              placeholder="e.g. 1"
              value={formData.student_id}
              onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Target Batch
            </label>
            <select
              required
              value={formData.batch_id}
              onChange={(e) => setFormData({ ...formData, batch_id: e.target.value })}
              className="w-full px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- Select Batch --</option>
              {batches.map((b) => (
                <option key={b.batch_id} value={b.batch_id}>
                  {b.batch_name} ({b.course_name})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
            <Button variant="outline" size="md" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" loading={saving}>
              {editingEnrollment ? 'Update Enrollment' : 'Enroll Student'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Student Profile Inspection Modal */}
      <Modal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title="Student Profile Details"
      >
        {profileLoading ? (
          <LoadingSpinner text="Fetching student profile..." />
        ) : !viewingProfile ? (
          <div className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No profile information recorded yet for this student.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
              <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center shrink-0">
                {viewingProfile.profile_photo ? (
                  <img
                    src={`${UPLOADS_BASE_URL}/${viewingProfile.profile_photo}`}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-bold text-slate-400">#</span>
                )}
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  Student #{viewingProfile.user_id}
                </h4>
                <p className="text-xs text-slate-500">
                  Mobile: {viewingProfile.mobile_number || 'N/A'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800">
                <span className="font-semibold block text-slate-400 uppercase text-[10px]">DOB</span>
                <span className="text-slate-800 dark:text-slate-200">
                  {viewingProfile.date_of_birth ? new Date(viewingProfile.date_of_birth).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800">
                <span className="font-semibold block text-slate-400 uppercase text-[10px]">Address</span>
                <span className="text-slate-800 dark:text-slate-200">
                  {viewingProfile.address || 'N/A'}
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              {viewingProfile.github_url && (
                <a
                  href={viewingProfile.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded bg-slate-50 dark:bg-slate-800 flex items-center gap-2 text-xs font-mono text-primary-600 dark:text-primary-400"
                >
                  <FaGithub className="h-4 w-4 shrink-0" />
                  <span className="truncate">{viewingProfile.github_url}</span>
                </a>
              )}
              {viewingProfile.linkedin_url && (
                <a
                  href={viewingProfile.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded bg-slate-50 dark:bg-slate-800 flex items-center gap-2 text-xs font-mono text-primary-600 dark:text-primary-400"
                >
                  <FaLinkedin className="h-4 w-4 shrink-0" />
                  <span className="truncate">{viewingProfile.linkedin_url}</span>
                </a>
              )}
            </div>

            <div className="pt-4 flex justify-end border-t border-slate-100 dark:border-slate-700">
              <Button variant="outline" size="md" onClick={() => setProfileModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageStudents;

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { submissionService } from '../../api/apiServices';
import { UPLOADS_BASE_URL } from '../../api/axiosClient';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineUpload,
  HiOutlineDocumentDownload,
  HiOutlineRefresh,
  HiOutlineCheckCircle,
  HiOutlineInformationCircle,
} from 'react-icons/hi';

const MySubmissions = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState([]);

  // Resubmit Modal state
  const [resubmitModalOpen, setResubmitModalOpen] = useState(false);
  const [activeSubmission, setActiveSubmission] = useState(null);
  const [resubmitFile, setResubmitFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadSubmissions = async () => {
    setLoading(true);
    try {
      const studentId = user?.id || 1;
      const res = await submissionService.getByUser(studentId);
      setSubmissions(res.data?.submissions || res.data || []);
    } catch (err) {
      console.error('Error fetching submissions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();
  }, [user]);

  const handleOpenResubmit = (sub) => {
    setActiveSubmission(sub);
    setResubmitFile(null);
    setMessage({ type: '', text: '' });
    setResubmitModalOpen(true);
  };

  const handleResubmit = async (e) => {
    e.preventDefault();
    if (!resubmitFile) {
      setMessage({ type: 'error', text: 'Please select a replacement file.' });
      return;
    }

    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const formData = new FormData();
      formData.append('submission_file', resubmitFile);

      const userId = user?.id || 1;
      await submissionService.resubmit(userId, activeSubmission.submission_id, formData);

      setMessage({ type: 'success', text: 'Assignment resubmitted successfully!' });
      await loadSubmissions();

      setTimeout(() => {
        setResubmitModalOpen(false);
      }, 1500);
    } catch (err) {
      console.error('Resubmission error:', err);
      const msg = err.response?.data?.message || 'Failed to resubmit. Please try again.';
      setMessage({ type: 'error', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading your submissions..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          My Submissions History
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review your submitted lab files, timestamps, and submit revisions
        </p>
      </div>

      <Card>
        {submissions.length === 0 ? (
          <div className="text-center py-12">
            <HiOutlineUpload className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-600 dark:text-slate-400 font-medium">No submissions recorded yet.</p>
            <p className="text-xs text-slate-400 mt-1">
              Go to Assignments to upload your first laboratory solution.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-xs uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Assignment #</th>
                  <th className="px-4 py-3">Submitted File</th>
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {submissions.map((sub) => {
                  const fileUrl = `${UPLOADS_BASE_URL}/${sub.file_path}`;
                  return (
                    <tr key={sub.submission_id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                        #{sub.submission_id}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                        Assignment #{sub.assignment_id}
                      </td>
                      <td className="px-4 py-3.5">
                        <a
                          href={fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 inline-flex items-center gap-1.5"
                        >
                          <HiOutlineDocumentDownload className="h-4 w-4" />
                          <span className="truncate max-w-[180px]">{sub.file_path}</span>
                        </a>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {sub.submitted_at ? new Date(sub.submitted_at).toLocaleString() : 'Recent'}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={sub.submission_status === 'RESUBMITTED' ? 'purple' : 'green'}>
                          {sub.submission_status || 'SUBMITTED'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          icon={HiOutlineRefresh}
                          onClick={() => handleOpenResubmit(sub)}
                        >
                          Resubmit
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

      {/* Resubmission Modal */}
      <Modal
        isOpen={resubmitModalOpen}
        onClose={() => setResubmitModalOpen(false)}
        title={`Resubmit Assignment #${activeSubmission?.assignment_id}`}
      >
        <form onSubmit={handleResubmit} className="space-y-4">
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

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Current file: <span className="font-mono text-slate-700 dark:text-slate-300">{activeSubmission?.file_path}</span>
          </p>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Select New File
            </label>
            <input
              type="file"
              required
              onChange={(e) => setResubmitFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-slate-700 dark:file:text-slate-200"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
            <Button
              variant="outline"
              size="md"
              onClick={() => setResubmitModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={submitting}
              icon={HiOutlineUpload}
            >
              Upload Revised File
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MySubmissions;

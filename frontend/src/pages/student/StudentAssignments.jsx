import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { assignmentService, moduleService, submissionService } from '../../api/apiServices';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiOutlineClipboardList,
  HiOutlineUpload,
  HiOutlineCalendar,
  HiOutlineCheckCircle,
  HiOutlineInformationCircle,
} from 'react-icons/hi';

const StudentAssignments = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [assignments, setAssignments] = useState([]);
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState('ALL');

  // Submit Modal state
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchData = async () => {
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
    fetchData();
  }, []);

  const filteredAssignments = assignments.filter((a) => {
    return selectedModule === 'ALL' || String(a.module_id) === String(selectedModule);
  });

  const handleOpenSubmitModal = (assignment) => {
    setActiveAssignment(assignment);
    setSelectedFile(null);
    setStatusMessage({ type: '', text: '' });
    setSubmitModalOpen(true);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setStatusMessage({ type: 'error', text: 'Please select a solution file to upload.' });
      return;
    }

    setSubmitting(true);
    setStatusMessage({ type: '', text: '' });

    try {
      const formData = new FormData();
      formData.append('assignment_id', activeAssignment.assignment_id);
      formData.append('user_id', user?.id || 1);
      formData.append('submission_file', selectedFile);

      await submissionService.submit(formData);

      setStatusMessage({
        type: 'success',
        text: 'Assignment submitted successfully! Check "My Submissions" to track status.',
      });
      setTimeout(() => {
        setSubmitModalOpen(false);
      }, 2000);
    } catch (err) {
      console.error('Submission error:', err);
      const msg = err.response?.data?.message || 'Failed to submit assignment. Please try again.';
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading assignments..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Assignments & Lab Tasks
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review requirements, deadlines, and upload your lab submissions
          </p>
        </div>

        {/* Module Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Module:</span>
          <select
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="ALL">All Modules</option>
            {modules.map((m) => (
              <option key={m.module_id} value={m.module_id}>
                {m.module_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredAssignments.length === 0 ? (
        <Card className="text-center py-12">
          <HiOutlineClipboardList className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-600 dark:text-slate-400 font-medium">No assignments found.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAssignments.map((item) => {
            const dueDate = item.due_date ? new Date(item.due_date) : null;
            const isOverdue = dueDate && dueDate < new Date();

            return (
              <Card key={item.assignment_id} className="flex flex-col justify-between hover:border-primary-400">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant={isOverdue ? 'red' : 'yellow'}>
                      {dueDate ? `Due: ${dueDate.toLocaleDateString()}` : 'No due date'}
                    </Badge>
                    <span className="text-xs font-medium text-slate-400">
                      {item.module_name || 'Module'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/80 space-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">Course:</span>
                      <span>{item.course_name || 'CDAC Track'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">Published by:</span>
                      <span>{item.created_by_name || 'Faculty'}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/80">
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full"
                    icon={HiOutlineUpload}
                    onClick={() => handleOpenSubmitModal(item)}
                  >
                    Submit Assignment File
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Submission Modal */}
      <Modal
        isOpen={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        title={`Submit: ${activeAssignment?.title || 'Assignment'}`}
      >
        <form onSubmit={handleSubmitAssignment} className="space-y-4">
          {statusMessage.text && (
            <div
              className={`p-3 rounded-lg text-sm flex items-start gap-2 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <HiOutlineCheckCircle className="h-5 w-5 shrink-0 text-emerald-500 mt-0.5" />
              ) : (
                <HiOutlineInformationCircle className="h-5 w-5 shrink-0 text-rose-500 mt-0.5" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Selected Assignment
            </label>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {activeAssignment?.title} ({activeAssignment?.module_name})
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Choose Solution File (PDF, DOC, ZIP, Image)
            </label>
            <input
              type="file"
              required
              onChange={handleFileChange}
              className="w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-slate-700 dark:file:text-slate-200"
            />
            {selectedFile && (
              <p className="mt-2 text-xs text-primary-600 dark:text-primary-400 font-medium">
                Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
              </p>
            )}
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700">
            <Button
              variant="outline"
              size="md"
              onClick={() => setSubmitModalOpen(false)}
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
              Upload Submission
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StudentAssignments;

import axiosClient from './axiosClient';

// ========================
// 1. AUTH SERVICES
// ========================
export const authService = {
  register: (data) => axiosClient.post('/api/auth/register', data),
  login: (data) => axiosClient.post('/api/auth/login', data),
};

// ========================
// 2. COURSES SERVICES
// ========================
export const courseService = {
  getAll: () => axiosClient.get('/courses'),
  getById: (id) => axiosClient.get(`/courses/${id}`),
  create: (data) => axiosClient.post('/courses', data),
  update: (id, data) => axiosClient.put(`/courses/${id}`, data),
  delete: (id) => axiosClient.delete(`/courses/${id}`),
};

// ========================
// 3. BATCHES SERVICES
// ========================
export const batchService = {
  getAll: () => axiosClient.get('/batches'),
  getById: (id) => axiosClient.get(`/batches/${id}`),
  getByCourse: (courseId) => axiosClient.get(`/batches/course/${courseId}`),
  create: (data) => axiosClient.post('/batches', data),
  update: (id, data) => axiosClient.put(`/batches/${id}`, data),
  delete: (id) => axiosClient.delete(`/batches/${id}`),
};

// ========================
// 4. MODULES SERVICES
// ========================
export const moduleService = {
  getAll: () => axiosClient.get('/modules'),
  getById: (id) => axiosClient.get(`/modules/${id}`),
  getByCourse: (courseId) => axiosClient.get(`/modules/course/${courseId}`),
  create: (data) => axiosClient.post('/modules', data),
  update: (id, data) => axiosClient.put(`/modules/${id}`, data),
  delete: (id) => axiosClient.delete(`/modules/${id}`),
};

// ========================
// 5. RESOURCES SERVICES
// ========================
export const resourceService = {
  getAll: () => axiosClient.get('/resources'),
  getById: (id) => axiosClient.get(`/resources/${id}`),
  getByModule: (moduleId) => axiosClient.get(`/resources/module/${moduleId}`),
  create: (data) => axiosClient.post('/resources', data),
  update: (id, data) => axiosClient.put(`/resources/${id}`, data),
  delete: (id) => axiosClient.delete(`/resources/${id}`),
};

// ========================
// 6. ASSIGNMENTS SERVICES
// ========================
export const assignmentService = {
  getAll: () => axiosClient.get('/assignments'),
  getById: (id) => axiosClient.get(`/assignments/${id}`),
  getByModule: (moduleId) => axiosClient.get(`/assignments/module/${moduleId}`),
  create: (data) => axiosClient.post('/assignments', data),
  update: (id, data) => axiosClient.put(`/assignments/${id}`, data),
  delete: (id) => axiosClient.delete(`/assignments/${id}`),
};

// ========================
// 7. STUDENT BATCHES (ENROLLMENTS)
// ========================
export const studentBatchService = {
  getAll: () => axiosClient.get('/student-batches'),
  getById: (id) => axiosClient.get(`/student-batches/${id}`),
  getByStudent: (studentId) => axiosClient.get(`/student-batches/student/${studentId}`),
  getByBatch: (batchId) => axiosClient.get(`/student-batches/batch/${batchId}`),
  enroll: (data) => axiosClient.post('/student-batches', data),
  update: (id, data) => axiosClient.put(`/student-batches/${id}`, data),
  delete: (id) => axiosClient.delete(`/student-batches/${id}`),
};

// ========================
// 8. LEARNING LINKS SERVICES
// ========================
export const learningLinkService = {
  getAll: () => axiosClient.get('/api/learning-links'),
  getByModule: (moduleId) => axiosClient.get(`/api/learning-links/module/${moduleId}`),
  create: (data) => axiosClient.post('/api/learning-links', data),
  update: (linkId, data) => axiosClient.put(`/api/learning-links/${linkId}`, data),
  delete: (linkId) => axiosClient.delete(`/api/learning-links/${linkId}`),
};

// ========================
// 9. NOTES SERVICES
// ========================
export const noteService = {
  getByUser: (userId) => axiosClient.get(`/notes/user/${userId}`),
  getById: (id, userId) => axiosClient.get(`/notes/${id}${userId ? `?user_id=${userId}` : ''}`),
  create: (data) => axiosClient.post('/notes', data),
  update: (id, data) => axiosClient.put(`/notes/${id}`, data),
  delete: (id, userId) => axiosClient.delete(`/notes/${id}${userId ? `?user_id=${userId}` : ''}`),
};

// ========================
// 10. STUDENT PROFILES (WITH PHOTO UPLOAD)
// ========================
export const studentProfileService = {
  getProfile: (userId) => axiosClient.get(`/student-profiles/${userId}`),
  createProfile: (userId, formData) => axiosClient.post(`/student-profiles/${userId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateProfile: (userId, formData) => axiosClient.put(`/student-profiles/${userId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

// ========================
// 11. ASSIGNMENT SUBMISSIONS (WITH FILE UPLOAD)
// ========================
export const submissionService = {
  getAll: () => axiosClient.get('/submissions'),
  getByUser: (userId) => axiosClient.get(`/submissions/user/${userId}`),
  getByAssignment: (assignmentId) => axiosClient.get(`/submissions/assignment/${assignmentId}`),
  submit: (formData) => axiosClient.post('/submissions', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  resubmit: (userId, submissionId, formData) => axiosClient.put(`/submissions/${userId}/${submissionId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

// ========================
// 12. SCHEDULE DOCUMENTS (WITH IMAGE UPLOAD)
// ========================
export const scheduleService = {
  getAll: (params) => axiosClient.get('/schedules', { params }),
  getById: (id) => axiosClient.get(`/schedules/${id}`),
  upload: (formData) => axiosClient.post('/schedules', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => axiosClient.delete(`/schedules/${id}`),
};

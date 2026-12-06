import express from 'express';

import { enrollStudent, getAllEnrollments, getEnrollmentById, getBatchesByStudent, getStudentsByBatch, updateEnrollment, deleteEnrollment } from '../controllers/studentBatchesController.js';

const studentBatchRouter = express.Router();

studentBatchRouter.post('/', enrollStudent);

studentBatchRouter.get('/', getAllEnrollments);

studentBatchRouter.get('/student/:studentId', getBatchesByStudent);

studentBatchRouter.get('/batch/:batchId', getStudentsByBatch);

studentBatchRouter.get('/:id', getEnrollmentById);

studentBatchRouter.put('/:id', updateEnrollment);

studentBatchRouter.delete('/:id', deleteEnrollment);

export default studentBatchRouter;
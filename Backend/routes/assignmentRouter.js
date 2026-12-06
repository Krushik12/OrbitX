
import { Router } from 'express';

import { addAssignment, getAllAssignments, getAssignmentById, getAssignmentsByModule, updateAssignment, deleteAssignment } from '../controllers/assignmentController.js';

const assignmentRouter = Router();

assignmentRouter.post('/', addAssignment);
assignmentRouter.get('/', getAllAssignments);
assignmentRouter.get('/:id', getAssignmentById);
assignmentRouter.get('/module/:moduleId', getAssignmentsByModule);
assignmentRouter.put('/:id', updateAssignment);
assignmentRouter.delete('/:id', deleteAssignment);

export default assignmentRouter;

import express from 'express';

import { addCourse, getAllCourses, getCourseById, updateCourse, deleteCourse } from '../controllers/courseController.js';

const courseRouter = express.Router();

courseRouter.post('/', addCourse);

courseRouter.get('/', getAllCourses);

courseRouter.get('/:id', getCourseById);

courseRouter.put('/:id', updateCourse);

courseRouter.delete('/:id', deleteCourse);

export default courseRouter;
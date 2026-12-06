import express from 'express';

import { addModule, getAllModules, getModuleById, getModulesByCourse, updateModule, deleteModule } from '../controllers/moduleController.js';

const moduleRouter = express.Router();

moduleRouter.post('/', addModule);

moduleRouter.get('/', getAllModules);

moduleRouter.get('/course/:courseId', getModulesByCourse);

moduleRouter.get('/:id', getModuleById);

moduleRouter.put('/:id', updateModule);

moduleRouter.delete('/:id', deleteModule);

export default moduleRouter;
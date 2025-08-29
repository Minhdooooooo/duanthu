import express from 'express';
import authRouter from './authRoutes.js';
import taskRouter from './taskRoutes.js';

const appRouter = express.Router();

appRouter.use('/', authRouter);
appRouter.use('/tasks', taskRouter);
export default appRouter;
